import Project from "./Entities/project.js";
import Todo from "./Entities/todo.js";
import Projects from "./Models/Projects.js";
import Todos from "./Models/Todos.js";
import "../src/main.css";
import Toastify from "toastify-js";
import escapeHtml from "validator/lib/escape.js";
import chevronDownSvg from "./Assets/icons/chevron-down.svg";
import chevronUpSvg from "./Assets/icons/chevron-up.svg";
import editSvg from "./Assets/icons/edit.svg";
import editSvg_w from "./Assets/icons/edit-w.svg";
import folderSvg from "./Assets/icons/folder.svg";
import deleteSvg from "./Assets/icons/trash-2.svg";
import deleteSvg_w from "./Assets/icons/trash-2-w.svg";
import "toastify-js/src/toastify.css";
import { format } from "date-fns";

function taskFlowController() {
    const createDefaultData = () => {
        if (Projects.findAll().length === 0) {
            const project = new Project(
                "Default Project",
                "This is the default project",
            );
            const todo1 = new Todo(
                "Default Todo 1",
                "This is the first default todo",
                project.id,
            );
        }
    };

    const cleanData = (data) => {
        return escapeHtml((data || "").trim());
    };

    const toast = (message, type) => {
        switch (type) {
            case "success":
                Toastify({
                    text: message,
                    duration: 5000,
                    gravity: "top", // top or bottom
                    position: "center", // left, center or right
                    style: { background: "#10b981" },
                }).showToast();
                break;
            case "warning":
                Toastify({
                    text: message,
                    duration: 5000,
                    gravity: "top", // top or bottom
                    position: "center", // left, center or right
                    style: { background: "#f59e0b" },
                }).showToast();
                break;
            case "error":
                break;
            default:
                break;
        }
    };

    return {
        toast,
        createDefaultData,
        cleanData,
    };
}

function projectsButtonHelper() {
    const projects = document.querySelectorAll("#projects__list .project");

    projects.forEach((project) => {
        project.addEventListener("click", function () {
            // 1. Find the currently active button
            const activeButton = document.querySelector(
                "#projects__list button.active",
            );

            if (activeButton) {
                // Remove the class from the old active button
                activeButton.classList.remove("active");
            }

            // 2. Add the active class to the clicked button
            this.classList.add("active");
        });
    });
}

function toggleMenu() {
    const main = document.querySelector("main");
    const hamburger = document.querySelector(".hamburger");
    const containers = document.querySelectorAll(".container");
    const projects = document.querySelector(".projects");

    const toggleHamburgerMenu = () => {
        projects.classList.toggle("active");
        hamburger.classList.toggle("active");
        containers.forEach((container) => {
            container.classList.toggle("active");
        });

        let activeProjectsElement = null;

        if (main.children[0].classList.contains("active")) {
            activeProjectsElement = window.getComputedStyle(
                document.querySelector(".projects.active"),
            ).position;
        }

        main.children[0].classList.contains("active") &&
            activeProjectsElement !== "absolute"
            ? (main.style.gridTemplateColumns = "auto 1fr")
            : (main.style.gridTemplateColumns = "1fr");
    };

    hamburger.addEventListener("click", () => {
        toggleHamburgerMenu();
    });

    // Define the media query
    const mediaQuery = window.matchMedia("(min-width: 1024px)");

    function handleTabletChange(mediaQuery) {
        // e.matches is true if the screen is 1024px wide or more
        if (mediaQuery.matches) {
            // Run your desktop-specific JavaScript here
            toggleHamburgerMenu();
        } else {
            // Run your mobile-specific JavaScript here
            projects.classList.remove("active");
            hamburger.classList.remove("active");
            containers.forEach((container) => {
                container.classList.remove("active");
            });

            main.children[0].classList.contains("active")
                ? (main.style.gridTemplateColumns = "auto 1fr")
                : (main.style.gridTemplateColumns = "1fr");
        }
    }

    // 1. Run the check immediately on page load
    handleTabletChange(mediaQuery);

    // 2. Watch for active screen size changes
    mediaQuery.addEventListener("change", handleTabletChange);
}

//IIFE for screen controller
(() => {
    const appController = taskFlowController();
    appController.createDefaultData();

    const defaultList = document.querySelector("#projects__list");
    let projectsList = document.querySelector("#projects__list");
    const confirmDeleteDialog = document.querySelector("#confirm-delete-dialog");
    const editTodoDialog = document.querySelector("#edit-todo-dialog");
    const editProjectSelect = document.querySelector("#edit-todo-project");
    const prjSaveEditBtn = document.querySelector("#create-edit-project-btn");
    const projectDialogTitle = document.querySelector(
        "#create-edit-project-title",
    );
    const editProjectDialog = document.querySelector(
        "#create-edit-project-dialog",
    );
    const projectItemsSelector = document.querySelector(
        "#project-items__select-all",
    );
    const deleteSelectedBtn = document.querySelector(".project-items__delete");
    const deleteMessage = document.querySelector("#confirm-delete-form p");
    const originalDeleteMessage = deleteMessage.innerHTML;
    const showAllTasksDiv = document.querySelector("#Projects__show-all.active");
    const AllTasksCount = document.querySelector("#Projects__item-count");
    const sortBy = document.querySelector("#sort-select");
    const log = console.log;

    const showAllTasks = () => {
        refreshAllTasksItemCount();
        showAllTasksDiv.querySelector("button").addEventListener("click", () => {
            const currentProject = document.querySelector(
                "#projects__list .project.active",
            );
            const showAllTitlePlaceholder = document.querySelector(
                ".project-items__title-text.placeholder",
            );
            showAllTitlePlaceholder.textContent = "All Todos";

            // Set the show all todos button to active, if current project is selected
            // Re-renders all todos instead of per-project
            if (currentProject) {
                sortBy.selectedIndex = 0;
                currentProject.classList.remove("active");
                showAllTasksDiv.classList.add("selected");
                renderAllProjectItems();
                syncCheckboxes();
                removeDeleteAllBtn();
                document.querySelector(
                    ".project-items__title #project-title",
                ).style.display = "none";
            }
        });
    };

    const refreshAllTasksItemCount = () => {
        AllTasksCount.textContent = Todos.findAll().length;
    };

    const updateProjectListFromAllTodos = () => {
        const projectTitleToUpdate = document.querySelector(
            ".project-items__title #project-title",
        );
        const projectsPlaceholder = document.querySelector(
            ".project-items__title-text.placeholder",
        );
        showAllTasksDiv.classList.remove("selected");
        projectsPlaceholder.textContent = "Project: ";
        projectTitleToUpdate.style.display = "inline-block";
    };

    const appSearch = () => {
        const currentProject = document.querySelector(
            "#projects__list .project.active",
        );
        const searchButton = document.querySelector("#todo-search__button");
        const searchInput = document.querySelector("#project-item-search-input");
        const clearSearchButton = document.querySelector("#todo-search__clear-btn");
        const projectsSearchButton = document.querySelector(
            "#project-search-input",
        );
        let c = 0;

        const removeClearButton = () => {
            if (clearSearchButton.classList.contains("show")) {
                c = 0;
                clearSearchButton.classList.toggle("show");
            }
        };

        const renderItemsAfterClear = () => {
            showAllTasksDiv.classList.contains("selected")
                ? renderAllProjectItems()
                : renderProjectItems(currentProject.dataset.projectId);
        };

        const clearButtonPress = () => {
            searchInput.value = "";
            removeClearButton();
            renderItemsAfterClear();
        };

        // Show clear button when user clicks on search input
        searchInput.addEventListener("click", function () {
            if (
                this.value.length > 0 &&
                !clearSearchButton.classList.contains("show")
            ) {
                clearSearchButton.classList.toggle("show");
                c = -1;
            }
        });

        // Search bar input
        searchInput.addEventListener("input", function (e) {
            if (c === 0) {
                clearSearchButton.classList.toggle("show");
                c = -1;
            }

            if (this.value.length === 0) {
                removeClearButton();
                renderItemsAfterClear();
            }
        });

        // Clear search input when clear button is clicked
        clearSearchButton.addEventListener("mousedown", () => {
            clearButtonPress();
        });

        // Search button
        searchButton.addEventListener("click", (e) => {
            const searchTerm = appController.cleanData(searchInput.value);
            if (searchTerm.length === 0) {
                return;
            }
            showAllTasksDiv.classList.contains("selected")
                ? renderAllProjectItems(searchTerm)
                : renderProjectItems(currentProject.dataset.projectId, searchTerm);
        });

        // todo enter & esc key event
        searchInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter" && !e.shiftKey) {
                searchButton.click();
            }

            if (e.key === "Escape" && !e.shiftKey) {
                clearButtonPress();
            }
        });

        projectsSearchButton.addEventListener("input", function (e) {
            if (!e.shiftKey) {
                renderProjects(this.value);
                renderProjectTitleAndItems();
                projectsButtonHelper();
            }
        });
    };

    const closeDialogOnOutsideClick = () => {
        document.querySelectorAll("dialog").forEach((dialog) => {
            dialog.addEventListener("click", (e) => {
                if (e.target === dialog) {
                    dialog.close();
                }
            });
        });
    };

    const confirmDeleteDialogControls = () => {
        const confirmDeleteBtn = document.querySelector("#confirm-delete-btn");

        confirmDeleteBtn.addEventListener("click", () => {
            const receivedObject = localStorage.getItem("entity") ?? null;
            let entity = receivedObject ? JSON.parse(receivedObject) : null;

            if (!entity) return;

            const activeProjectButton = document.querySelector(
                "#projects__list button.active",
            );

            if (Array.isArray(entity)) {
                entity.forEach((todoId) => {
                    const todo = Todos.findById(todoId);
                    if (todo instanceof Todo) {
                        todo.delete();
                    }
                });

                if (activeProjectButton) {
                    renderProjectItems(activeProjectButton.dataset.projectId);
                } else if (showAllTasksDiv.classList.contains("selected")) {
                    renderAllProjectItems();
                }
                projectItemsSelector.checked = false;
                deleteSelectedBtn.classList.remove("show");
                appController.toast("✓ Todo(s) Deleted Successfully!", "success");
            } else {
                entity =
                    "dueDate" in entity
                        ? Todos.findById(entity.id)
                        : Projects.findById(entity.id);

                if (entity instanceof Todo) {
                    entity.delete();
                    if (activeProjectButton) {
                        renderProjectItems(activeProjectButton.dataset.projectId);
                    } else if (showAllTasksDiv.classList.contains("selected")) {
                        renderAllProjectItems();
                    }
                    appController.toast("✓ Todo Deleted Successfully!", "success");
                } else if (entity instanceof Project) {
                    entity.delete();
                    if (showAllTasksDiv.classList.contains("selected")) {
                        updateProjectListFromAllTodos();
                    }
                    renderProjects();
                    renderProjectTitleAndItems();
                    projectsButtonHelper();

                    Todos.findAllByProject(entity.id).forEach((todo) => {
                        todo.delete();
                    });
                }
            }

            if (!(entity instanceof Project)) {
                syncProjectTodoCounts();
                syncCheckboxes();
            }

            deleteMessage.innerHTML = originalDeleteMessage;
            refreshAllTasksItemCount();
            confirmDeleteDialog.close();
        });
    };

    const editTodoDialogControls = () => {
        const saveEditBtn = document.querySelector("#save-edit-btn");
        const editTitleInput = document.querySelector("#edit-todo-title");
        const editDescriptionInput = document.querySelector(
            "#edit-todo-description",
        );
        const editDueDateInput = document.querySelector("#edit-todo-due-date");
        const editPrioritySelect = document.querySelector("#edit-todo-priority");

        saveEditBtn.addEventListener("click", function () {
            const todo = Todos.findById(this.dataset.todoId) ?? null;

            if (!todo) {
                alert("Todo not found!");
                return;
            }

            const currentProjectId = showAllTasksDiv.classList.contains("selected")
                ? todo.getProject().id
                : document.querySelector("#projects__list button.active").dataset
                    .projectId;

            const title = editTitleInput.value;
            const description = editDescriptionInput.value;

            if (!title.trim()) {
                alert("Title is required.");
                return;
            }

            const data = {
                newTitle: appController.cleanData(title),
                newDescription: appController.cleanData(description),
                newProjectId: editProjectSelect.value,
                newDueDate: editDueDateInput.value || null,
                newPriority: editPrioritySelect.value,
            };

            todo.edit(data);

            const activeProjectButton = document.querySelector(
                "#projects__list button.active",
            );
            if (activeProjectButton) {
                renderProjectItems(activeProjectButton.dataset.projectId);
            } else if (showAllTasksDiv.classList.contains("selected")) {
                renderAllProjectItems();
            }

            // Render project list again after moving a todo
            if (editProjectSelect.value !== currentProjectId) {
                // Re-render projects list
                renderProjects();
                projectsButtonHelper();
                updateProjectListFromAllTodos();
            }

            appController.toast("✓ Todo Updated Successfully!", "success");

            editTodoDialog.close();
        });
    };

    const createEditProjectDialogControls = () => {
        const openCreateProjectDialog = document.querySelector(
            "#open-create-project-dialog-btn",
        );
        const createProjectDialog = document.querySelector(
            "#create-edit-project-dialog",
        );
        const form = document.querySelector("#create-edit-project-form");
        // Create project dialog
        openCreateProjectDialog.addEventListener("click", () => {
            if (prjSaveEditBtn.dataset.ProjectId) {
                editProjectDialog.querySelector("#project-name").value = "";
                editProjectDialog.querySelector("#project-description").value = "";
                projectDialogTitle.textContent = "Create New Project";
                prjSaveEditBtn.textContent = "Create Project";
                prjSaveEditBtn.dataset.ProjectId = "";
            }

            createProjectDialog.showModal();
        });

        form.addEventListener("submit", function (e) {
            e.preventDefault();
            const formData = new FormData(this);
            try {
                const name = appController.cleanData(formData.get("project-name"));
                const description = appController.cleanData(
                    formData.get("project-description"),
                );
                const projectId = prjSaveEditBtn.dataset.ProjectId;
                const projectTitle = document.querySelector(
                    ".project-items__title #project-title",
                );

                if (!projectId) {
                    //Create new
                    const createdProject = new Project(name, description);
                    // Re-render projects list
                    renderProjects();
                    if (showAllTasksDiv.classList.contains("selected")) {
                        updateProjectListFromAllTodos();
                    }
                    const firstProject = document.querySelector(
                        "#projects__list button.active",
                    );
                    firstProject.classList.remove("active");
                    const newProject = document.querySelector(
                        `[data-project-id="${createdProject.id}"]`,
                    );
                    newProject.classList.add("active");
                    projectTitle.textContent = name;
                    renderProjectItems(newProject.id);
                } else {
                    const data = {
                        newName: name,
                        newDescription: description,
                    };
                    const editedProject = document.querySelector(
                        `[data-project-id="${projectId}"]`,
                    );
                    const project = Projects.findById(projectId);
                    project.edit(data);
                    const projectTodoCount = Todos.findAllByProject(project.id).length;

                    const activeProjectButton = document.querySelector(
                        "#projects__list button.active",
                    );
                    if (
                        activeProjectButton &&
                        activeProjectButton.dataset.projectId === projectId
                    ) {
                        projectTitle.textContent = project.name;
                    } else {
                        if (showAllTasksDiv.classList.contains("selected")) {
                            updateProjectListFromAllTodos();
                            editedProject.classList.add("active");
                        } else {
                            const activeButton = document.querySelector(
                                "#projects__list button.active",
                            );
                            activeButton.classList.remove("active");
                            editedProject.classList.add("active");
                        }

                        projectTitle.textContent = project.name;
                        renderProjectItems(projectId);
                    }
                    editedProject.querySelector(".project-title").textContent =
                        project.name;
                    appController.toast("✓ Project Updated Successfully!", "success");
                }

                this.reset();
                projectsButtonHelper();
                createProjectDialog.close();
            } catch (error) {
                console.error(error.message);
                alert(error.message);
                return;
            }
        });
    };

    const createTodoDialogControls = () => {
        const openCreateTodoDialog = document.querySelector(
            "#project-items__create-todo-btn",
        );
        const createTodoDialog = document.querySelector("#create-todo-dialog");
        const projectSelect = document.querySelector("#project-select");

        openCreateTodoDialog.addEventListener("click", () => {
            // Populate project select options
            const projects = Projects.findAll();
            projectSelect.innerHTML = "";

            projects.forEach((project) => {
                const option = document.createElement("option");
                option.name = project.name;
                option.value = project.id;
                option.textContent = project.name;
                projectSelect.appendChild(option);
            });

            createTodoDialog.showModal();
        });

        const form = document.querySelector("#create-todo-form");
        form.addEventListener("submit", (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            try {
                const title = formData.get("todo-title");
                const description = formData.get("todo-description");
                const projectId = formData.get("project-user-choice");
                const dueDate = formData.get("todo-due-date") || null;
                const priority = formData.get("priority-user-choice");
                const todo = new Todo(title, description, projectId, dueDate, priority);

                // Clear form inputs
                form.reset();

                // Re-render project items if the new todo belongs to the currently viewed project
                const activeProjectButton = document.querySelector(
                    "#projects__list button.active",
                );
                const check =
                    activeProjectButton &&
                    activeProjectButton.dataset.projectId === projectId;
                if (
                    activeProjectButton &&
                    activeProjectButton.dataset.projectId === projectId
                ) {
                    renderProjectItems(projectId);
                } else if (showAllTasksDiv.classList.contains("selected")) {
                    renderAllProjectItems();
                }
            } catch (error) {
                alert(error.message);
                return;
            }
            syncProjectTodoCounts();
            refreshAllTasksItemCount();
            syncCheckboxes();
            createTodoDialog.close();
        });
    };

    /**
     * @param {string} searchTerm - User project search term
     */
    const renderProjects = (searchTerm = "") => {
        let projects;
        try {
            projects = searchTerm
                ? Projects.findByName(searchTerm)
                : Projects.findAll();
        } catch (error) {
            console.error(error);
            return;
        }
        projectsList.innerHTML = "";

        projects.forEach((project, index) => {
            const folderIcon = document.createElement("img");
            folderIcon.src = folderSvg;
            folderIcon.alt = "Folder Icon";
            const projectElement = document.createElement("button");
            const projectTodoCount = Todos.findAllByProject(project.id).length;
            if (index === 0) {
                projectElement.classList.add("active");
            }
            const projectTitleSpan = document.createElement("span");
            const projectTitleText = document.createElement("span");
            const projectTodosCountText = document.createElement("span");
            projectTodosCountText.id = "projectTodosCountText";

            projectTitleText.classList.add("project-title");

            projectElement.classList.add("project");
            projectElement.dataset.projectId = project.id;
            projectTitleText.textContent = project.name;
            projectTodosCountText.textContent = `(${projectTodoCount})`;

            projectTitleSpan.prepend(folderIcon);
            projectTitleSpan.append(projectTitleText, projectTodosCountText);

            projectElement.appendChild(projectTitleSpan);
            applicationControlButtons(projectElement);
            projectsList.appendChild(projectElement);
        });
    };

    const applicationControlButtons = (controlElement) => {
        const isProjectContainer = controlElement.classList.contains("project");
        const controlSpan = document.createElement("span");
        controlElement.appendChild(controlSpan);
        const editBtn = document.createElement("button");
        const deleteBtn = document.createElement("button");

        const chevronBtn = document.createElement("button");
        const chevronIcon = document.createElement("img");

        const editIcon = document.createElement("img");
        editIcon.src = editSvg_w;
        editIcon.alt = "Edit";
        editBtn.appendChild(editIcon);

        const deleteIcon = document.createElement("img");
        deleteIcon.src = deleteSvg_w;
        deleteIcon.alt = "Delete";
        deleteBtn.appendChild(deleteIcon);

        if (!isProjectContainer) {
            editIcon.src = editSvg;
            deleteIcon.src = deleteSvg;
            controlSpan.classList.add("todo-controls");

            chevronIcon.src = chevronDownSvg;
            chevronIcon.alt = "expand";
            chevronBtn.appendChild(chevronIcon);
            controlSpan.appendChild(chevronBtn);
        }

        controlSpan.append(editBtn, deleteBtn);

        // @card = cardelement
        const createExpandedCard = (card, todo) => {
            // Column 1: Todo Title
            const titleInput = document.createElement("input");
            titleInput.type = "text";
            titleInput.value = todo.title;
            titleInput.placeholder = "Todo Title";
            titleInput.style.marginRight = "0.5rem";
            titleInput.id = "todo-title";

            const titleLabel = document.createElement("label");
            titleLabel.textContent = "Title";
            titleLabel.setAttribute("for", "todo-title");

            const formControl__title = document.createElement("div");
            formControl__title.classList.add("form-control__title");
            formControl__title.append(titleLabel, titleInput);

            // Todo Description
            const descriptionLabel = document.createElement("label");
            descriptionLabel.textContent = "Description";
            descriptionLabel.setAttribute("for", "todo-description");

            const descriptionInput = document.createElement("textarea");
            descriptionInput.id = "todo-description";
            descriptionInput.rows = 5;
            descriptionInput.name = "todo-description";
            descriptionInput.value = todo.description;
            descriptionInput.placeholder = "Todo Description";

            const formControl__description = document.createElement("div");
            formControl__description.classList.add("form-control__description");
            formControl__description.append(descriptionLabel, descriptionInput);

            const formControl1 = document.createElement("div");
            formControl1.classList.add("form-control", "title");
            formControl1.append(formControl__description);

            // Column 2: Due date
            const dueDateLabel = document.createElement("label");
            dueDateLabel.textContent = "Due Date";
            dueDateLabel.setAttribute("for", "todo-due-date");

            const dueDateInput = document.createElement("input");
            const myDiv = document.createElement("div");
            dueDateInput.id = "todo-due-date";
            dueDateInput.type = "date";
            dueDateInput.placeholder = "Select due date";
            dueDateInput.name = "todo-due-date";
            dueDateInput.value = todo.dueDate
                ? new Date(todo.dueDate).toISOString().split("T")[0]
                : "";

            if (todo.completed) {
                dueDateInput.disabled = true;
            }

            const formControl__duedate = document.createElement("div");
            formControl__duedate.classList.add("form-control__duedate");
            formControl__duedate.append(dueDateLabel, dueDateInput);

            const formControl2 = document.createElement("div");
            formControl2.classList.add("form-control", "duedate");
            formControl2.append(formControl__duedate);

            // Column 3: Priority
            const priorityLabel = document.createElement("label");
            priorityLabel.textContent = "Priority";
            priorityLabel.setAttribute("for", "todo-priority-user-choice");

            const prioritySelect = document.createElement("select");
            prioritySelect.id = "todo-priority-user-choice";
            prioritySelect.name = "priority-user-choice";
            const todoPriorityCapitalized =
                todo.priority.charAt(0).toUpperCase() + todo.priority.slice(1);

            ["High", "Medium", "Low"].forEach((element) => {
                const option = document.createElement("option");
                option.value = element;
                option.textContent = element;
                if (element == todoPriorityCapitalized) {
                    option.selected = true;
                }
                prioritySelect.appendChild(option);
            });

            const formControl__priority = document.createElement("div");
            formControl__priority.classList.add("form-control__priority");
            formControl__priority.append(priorityLabel, prioritySelect);

            const formControl3 = document.createElement("div");
            formControl3.classList.add("form-control", "priority");
            formControl3.append(formControl__priority);

            const hiddenCheckbox = document.createElement("input");
            hiddenCheckbox.id = "expanded-card-checkbox";
            hiddenCheckbox.type = "checkbox";
            hiddenCheckbox.style.visibility = "hidden";

            const formControlButtons = document.createElement("div");
            const formControlButtonsContainer = document.createElement("div");
            formControlButtons.classList.add("form-control__buttons");
            formControlButtonsContainer.classList.add(
                "form-control__buttons",
                "container",
            );

            const saveBtn = document.createElement("button");
            saveBtn.textContent = "Save Changes";
            saveBtn.id = "expanded-save-btn";
            saveBtn.type = "submit";

            const markCompleteBtn = document.createElement("button");
            markCompleteBtn.textContent = todo.completed
                ? "Mark as Incomplete"
                : "Mark as Complete";
            markCompleteBtn.id = "expanded-complete-btn";
            markCompleteBtn.type = "button";

            const deleteToDoBtn = document.createElement("button");
            deleteToDoBtn.textContent = "Delete Todo";
            deleteToDoBtn.id = "expanded-delete-btn";
            deleteToDoBtn.type = "button";

            formControlButtonsContainer.append(
                saveBtn,
                markCompleteBtn,
                deleteToDoBtn,
            );

            const CreatedAtDate = document.createElement("span");

            CreatedAtDate.textContent =
                "Created: " + new Date(todo.createdAt).toISOString().split("T")[0];

            formControlButtons.append(formControlButtonsContainer, CreatedAtDate);

            card.append(
                hiddenCheckbox,
                formControl1,
                formControl2,
                formControl3,
                formControlButtons,
            );

            return card;
        };

        // two seperate control pockets are required
        controlSpan.addEventListener("click", (e) => {
            // Prevent the click from propagating to the project button
            e.stopPropagation();
            const target = e.target;
            const setDialogEntity = (entity) => {
                const entities = document.querySelectorAll(".entity");
                entities.forEach((element) => {
                    element.textContent = entity;
                });
            };

            const toggleExpandedClass = (target) => {
                const todo = target.closest(".project-items__todo");
                const expandedDueDate = todo.querySelector("#project-item__due-date");
                const expandedPriority = todo.querySelector("#project-item__priority");
                expandedDueDate.classList.toggle("expanded");
                expandedPriority.classList.toggle("expanded");
            };

            // Controls for the project buttons
            if (isProjectContainer) {
                const projectId = controlElement.dataset.projectId;
                const project = Projects.findById(projectId);

                if (target === editBtn || target === editIcon) {
                    // Handle edit project
                    editProjectDialog.querySelector("#project-name").value = project.name;
                    editProjectDialog.querySelector("#project-description").value =
                        project.description;
                    projectDialogTitle.textContent = "Edit Project";
                    prjSaveEditBtn.textContent = "Save Changes";
                    prjSaveEditBtn.dataset.ProjectId = project.id;

                    editProjectDialog.showModal();
                } else if (target === deleteBtn || target === deleteIcon) {
                    // Handle delete project
                    localStorage.setItem("entity", JSON.stringify(project));
                    setDialogEntity("Project");
                    confirmDeleteDialog.showModal();
                }
            } else {
                // Controls for the todo buttons
                const todoId = controlElement.dataset.todoId;
                const todo = Todos.findById(todoId);

                if (target === chevronBtn || target === chevronIcon) {
                    // Handle expand/collapse card
                    if (target.alt === "expand") {
                        const expandedCardContainerForm = document.createElement("form");
                        chevronIcon.src = chevronUpSvg;
                        chevronIcon.alt = "collapse";
                        expandedCardContainerForm.classList.add("expanded-card", "open");
                        toggleExpandedClass(target);
                        controlElement.appendChild(
                            createExpandedCard(expandedCardContainerForm, todo),
                        );
                        const formButtons = expandedCardContainerForm.querySelector(
                            ".form-control__buttons",
                        );

                        formButtons.addEventListener("click", (e) => {
                            e.preventDefault();
                            const target = e.target;
                            const dueDateElement = controlElement.querySelector(
                                "#project-item__due-date",
                            );

                            if (target.id === "expanded-save-btn") {
                                const formData = new FormData(expandedCardContainerForm);
                                // console.log([...formData]);
                                const activeProjectButton = document.querySelector(
                                    "#projects__list button.active",
                                );
                                const newDescription = appController.cleanData(
                                    formData.get("todo-description") ?? todo.description,
                                );
                                const newDueDate = appController.cleanData(
                                    formData.get("todo-due-date") ?? todo.dueDate,
                                );
                                const newPriority = appController.cleanData(
                                    formData.get("priority-user-choice") ?? todo.priority,
                                );
                                const oldDueDate = todo.dueDate
                                    ? new Date(todo.dueDate).toISOString().split("T")[0]
                                    : null;
                                const oldPriority = todo.priority;

                                const data = {
                                    newDescription: newDescription,
                                    newDueDate: newDueDate || null,
                                    newPriority: newPriority,
                                };

                                todo.edit(data);

                                if (newDueDate !== oldDueDate) {
                                    dueDateElement.textContent = newDueDate
                                        ? new Date(newDueDate).toLocaleDateString()
                                        : "No due date";
                                }

                                console.error(controlElement);

                                if (newPriority !== oldPriority) {
                                    const priorityElementExpanded = controlElement.querySelector(
                                        "#project-item__priority",
                                    );
                                    const priorityDecoratorExpanded =
                                        controlElement.querySelector("#project-item__decorator");
                                    const projectItemPriorityTextExpanded =
                                        controlElement.querySelector("#project-item__text");

                                    priorityElementExpanded.textContent = "";
                                    priorityElementExpanded.classList =
                                        `${newPriority}`.toLowerCase();

                                    priorityDecoratorExpanded.classList =
                                        `${newPriority}`.toLowerCase();

                                    projectItemPriorityTextExpanded.textContent = newPriority;
                                    projectItemPriorityTextExpanded.classList =
                                        `${newPriority}`.toLowerCase();

                                    priorityElementExpanded.append(
                                        priorityDecoratorExpanded,
                                        projectItemPriorityTextExpanded,
                                    );
                                }
                                appController.toast("✓ Todo Updated Successfully!", "success");
                            } else if (target.id === "expanded-complete-btn") {
                                todo.toggleComplete();
                                const checkboxElement = controlElement.querySelector(
                                    "#project-item__select",
                                );
                                const dueDateElement = controlElement.querySelector(
                                    ".form-control__duedate #todo-due-date",
                                );

                                if (todo.completed) {
                                    checkboxElement.checked = true;
                                    checkboxElement.disabled = true;
                                    dueDateElement.disabled = true;
                                    // dueDateElement.classList.add('completed');
                                    controlElement.classList.add("completed");
                                } else {
                                    checkboxElement.checked = false;
                                    checkboxElement.disabled = false;
                                    dueDateElement.disabled = false;
                                    // dueDateElement.classList.remove('completed');
                                    controlElement.classList.remove("completed");
                                }

                                appController.toast(
                                    "✓ Todo Marked as " +
                                    (todo.completed ? "Complete" : "Incomplete") +
                                    "!",
                                    "success",
                                );

                                target.textContent = todo.completed
                                    ? "Mark as Incomplete"
                                    : "Mark as Complete";
                            } else if (target.id === "expanded-delete-btn") {
                                //confirmDeleteDialogControls(todo);
                                localStorage.setItem("entity", JSON.stringify(todo));
                                confirmDeleteDialog.showModal();
                            }
                        });
                    } else {
                        toggleExpandedClass(target);
                        chevronIcon.src = chevronDownSvg;
                        chevronIcon.alt = "expand";
                        const expandedCard = controlElement.querySelector(
                            ".expanded-card.open",
                        );
                        if (expandedCard && expandedCard.parentNode === controlElement) {
                            controlElement.removeChild(expandedCard);
                        }
                    }
                } else if (target === editBtn || target === editIcon) {
                    // Handle delete todo show dialog asking user to delete
                    const dueDate = document.querySelector("#edit-todo-due-date");
                    //const editProjectSelect = document.querySelector('#edit-todo-project');
                    const saveEditBtn = document.querySelector("#save-edit-btn");
                    saveEditBtn.dataset.todoId = todo.id;

                    editProjectSelect.innerHTML = "";
                    const projects = Projects.findAll();
                    projects.forEach((project) => {
                        const option = document.createElement("option");
                        option.value = project.id;
                        option.textContent = project.name;
                        editProjectSelect.appendChild(option);
                    });

                    document.querySelector("#edit-todo-title").value = todo.title;
                    document.querySelector("#edit-todo-description").value =
                        todo.description;
                    dueDate.value = todo.dueDate
                        ? new Date(todo.dueDate).toISOString().split("T")[0]
                        : "";
                    document.querySelector("#edit-todo-priority").value = todo.priority;
                    document.querySelector("#edit-todo-project").value = todo.projectId;

                    if (todo.completed) {
                        dueDate.disabled = true;
                    }

                    editTodoDialog.showModal();
                } else if (target === deleteBtn || target === deleteIcon) {
                    // Handle delete todo
                    //confirmDeleteDialogControls(todo);
                    localStorage.setItem("entity", JSON.stringify(todo));
                    setDialogEntity("Todo");
                    confirmDeleteDialog.showModal();
                }
            }
        });
    };

    /**
     * @param {string} projectId - Project ID
     * @param {string} searchTerm - User title search term
     */
    const renderProjectItems = (projectId, searchTerm = "") => {
        const todos = !searchTerm
            ? Todos.findAllByProject(projectId)
            : Todos.findByTitleAndProject(searchTerm, projectId);
        const projectItemsContainer = document.querySelector(
            ".project-items__todos",
        );
        projectItemsContainer.innerHTML = "";

        // Only render items if they exist
        if (todos.length <= 0) {
            console.error("No items found");
            return;
        }

        sortTodosBy(todos);

        createTodos(projectItemsContainer, todos);
    };

    const sortTodosBy = (todos, sortby = "due-date") => {
        if (sortby == "due-date") {
            todos.sort((a, b) => Date.parse(a.dueDate) - Date.parse(b.dueDate));
        } else if (sortby == "creation-date") {
            todos.sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
        } else if (sortby == "priority") {
            const weights = { High: 1, Medium: 2, Low: 3 };
            todos.sort((a, b) => weights[a.priority] - weights[b.priority]);
        }
    };

    /**
     * @param {string} searchTerm - User title search term
     */
    const renderAllProjectItems = (searchTerm = "") => {
        const todos = !searchTerm ? Todos.findAll() : Todos.findByTitle(searchTerm);
        const projectItemsContainer = document.querySelector(
            ".project-items__todos",
        );
        projectItemsContainer.innerHTML = "";

        // Only render items if they exist
        if (todos.length <= 0) {
            console.error("No items found");
            return;
        }

        sortTodosBy(todos);

        createTodos(projectItemsContainer, todos);
    };

    // Helper.
    const createTodos = (container, todos) => {
        todos.forEach((todo) => {
            const projectItem = document.createElement("div");
            projectItem.dataset.todoId = todo.id;
            projectItem.classList.add("todo", "project-items__todo", "todo-grid");

            const projectItemCheckBox = document.createElement("input");
            projectItemCheckBox.type = "checkbox";
            projectItemCheckBox.id = "project-item__select";
            projectItemCheckBox.dataset.todoId = todo.id;
            projectItemCheckBox.name = "project-item__select";

            if (todo.completed) {
                projectItemCheckBox.checked = true;
                projectItemCheckBox.disabled = true;
                projectItem.classList.add("completed");
            }

            const projectItemTitle = document.createElement("span");
            projectItemTitle.textContent = todo.title;
            projectItemTitle.classList.add("todo-title");

            const projectItemDueDate = document.createElement("span");
            projectItemDueDate.id = "project-item__due-date";
            projectItemDueDate.textContent = todo.dueDate
                ? format(new Date(todo.dueDate), "d MMM yyyy")
                : "No due date";
            log(format(new Date(todo.dueDate), "d MMM yyyy"));

            const projectItemPriority = document.createElement("span");
            projectItemPriority.id = "project-item__priority";
            projectItemPriority.classList.add(`${todo.priority}`.toLowerCase());

            const priorityDecorator = document.createElement("span");
            priorityDecorator.id = "project-item__decorator";
            priorityDecorator.textContent = "●";
            priorityDecorator.classList.add(`${todo.priority}`.toLowerCase());

            const projectItemPriorityText = document.createElement("span");
            projectItemPriorityText.id = "project-item__text";
            projectItemPriorityText.textContent = todo.priority;
            projectItemPriorityText.classList.add(`${todo.priority}`.toLowerCase());

            projectItemPriority.prepend(priorityDecorator, projectItemPriorityText);

            projectItem.append(
                projectItemCheckBox,
                projectItemTitle,
                projectItemDueDate,
                projectItemPriority,
            );

            projectItemTitle.addEventListener("click", (e) => {
                const target = e.target;

                if (target.classList.contains("todo-title")) {
                    //const todoId = todo.id;
                    const revertTarget = target;
                    let isSubmitting = false;
                    //const todo = Todos.findById(todoId);
                    const todoInput = document.createElement("input");
                    todoInput.type = "text";
                    todoInput.value = todo.title;
                    target.replaceWith(todoInput);
                    todoInput.focus();
                    todoInput.select();

                    todoInput.addEventListener("keydown", function (e) {
                        if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            isSubmitting = true;
                            const newTitle = todoInput.value.trim();
                            if (newTitle.length === 0) {
                                this.replaceWith(revertTarget);
                                alert("Title cannot be empty");
                            }

                            if (newTitle && newTitle !== todo.title) {
                                try {
                                    // Prevent the blur event from firing when the user is submitting the form with Enter or Escape
                                    todo.edit({ newTitle: newTitle });
                                    revertTarget.textContent = todo.title;
                                } catch (error) {
                                    alert(error.message);
                                }
                            }
                            this.replaceWith(revertTarget);
                        }

                        if (e.key === "Escape" && !e.shiftKey) {
                            isSubmitting = true;
                            this.replaceWith(revertTarget);
                        }
                    });

                    todoInput.addEventListener("blur", function (e) {
                        if (isSubmitting) {
                            isSubmitting = false;
                            return;
                        }

                        const newTitle = todoInput.value.trim();
                        if (newTitle.length === 0) {
                            alert("Title cannot be empty");
                        }
                        if (newTitle && newTitle !== todo.title) {
                            e.preventDefault();
                            todo.edit({ newTitle: newTitle });
                            revertTarget.textContent = todo.title;
                        }
                        this.replaceWith(revertTarget);
                    });
                }
            });

            applicationControlButtons(projectItem);

            container.appendChild(projectItem);
        });
    };

    /**
     * Renders the project title and project items
     */
    const renderProjectTitleAndItems = () => {
        const projectTitle = document.querySelector(
            ".project-items__title #project-title",
        );
        projectsList = document.querySelector("#projects__list");
        // Logic for selecting projects in the projects list
        projectsList.addEventListener("click", (e) => {
            if (e.target.classList.contains("project")) {
                const target = e.target;
                const projectName = Projects.findById(target.dataset.projectId)?.name;
                console.error(projectTitle);
                projectTitle.textContent = projectName;
                renderProjectItems(target.dataset.projectId);
                syncCheckboxes();
                removeDeleteAllBtn();
                if (showAllTasksDiv.classList.contains("selected")) {
                    const projectsPlaceholder = document.querySelector(
                        ".project-items__title-text.placeholder",
                    );
                    sortBy.selectedIndex = 0;
                    showAllTasksDiv.classList.remove("selected");
                    projectsPlaceholder.textContent = "Project: ";
                    // To show the project name again after moving from
                    // show all todos to a different project
                    projectTitle.style.display = "inline-block";
                }
            }
        });

        const firstProjectId = projectsList.hasChildNodes()
            ? projectsList.firstChild.dataset.projectId
            : null;

        if (firstProjectId) {
            const firstProject = Projects.findById(firstProjectId);
            projectTitle.textContent = firstProject.name;
            renderProjectItems(firstProject.id);
        } else {
            projectTitle.textContent = "No Projects";
            document.querySelector(".project-items__todos").innerHTML = "";
        }
    };

    /**
     * Event listener for selecting all todos
     */
    const selectAllItems = () => {
        projectItemsSelector.addEventListener("change", (e) => {
            const checkBoxes = document.querySelectorAll(
                '.project-items__todos input[type="checkbox"]',
            );

            const isChecked = e.target.checked;
            checkBoxes.forEach((checkbox) => {
                checkbox.checked = isChecked;
            });
            deleteSelectedBtn.classList.toggle("show", isChecked);
        });
        syncCheckboxes();
    };

    /**
     * Allows you to select individual checkboxes.
     * When the list of todos get re-rendered this needs to run as well
     */
    const syncCheckboxes = () => {
        const checkBoxes = document.querySelectorAll(
            '.project-items__todos input[type="checkbox"]',
        );

        if (checkBoxes.length === 0) {
            deleteSelectedBtn.classList.remove("show");
            projectItemsSelector.checked = false;
            return;
        }

        checkBoxes.forEach((checkbox) => {
            checkbox.addEventListener("change", () => {
                //convert node list to array
                const isChecked = Array.from(checkBoxes).some((cb) => cb.checked);
                // show the delete all button if all items are checked
                deleteSelectedBtn.classList.toggle("show", isChecked);

                const selectedCheckboxes = document.querySelectorAll(
                    '.project-items__todos input[type="checkbox"]:checked',
                );

                if (checkBoxes.length === selectedCheckboxes.length) {
                    projectItemsSelector.checked = true;
                }
            });
        });
    };

    /**
     * Logic for the delete button that shows up when a todo is selected/checked
     */
    const deleteSelectedItems = () => {
        const deleteSelectedBtn = document.querySelector(".project-items__delete");
        deleteSelectedBtn.addEventListener("click", () => {
            const selectedCheckboxes = document.querySelectorAll(
                '.project-items__todos input[type="checkbox"]:checked',
            );
            if (selectedCheckboxes.length === 0) {
                alert("No items selected for deletion.");
                return;
            }

            let todoIdsToDelete = Array.from(selectedCheckboxes).map(
                (checkbox) => checkbox.dataset.todoId,
            );

            localStorage.setItem("entity", JSON.stringify(todoIdsToDelete));

            deleteMessage.textContent = `Are you sure you want to delete ${selectedCheckboxes.length} selected item(s)?`;
            confirmDeleteDialog.showModal();
            todoIdsToDelete = []; // Clear the array after deletion
        });
    };

    const syncProjectTodoCounts = () => {
        const projects = document.querySelectorAll("#projects__list .project");

        projects.forEach((projectElement) => {
            const project = Projects.findById(projectElement.dataset.projectId);

            const projectTodoCount = Todos.findAllByProject(project.id).length;

            projectElement.querySelector("#projectTodosCountText").textContent =
                ` (${projectTodoCount})`;
        });
    };

    /**
     * Unchecks the select all checkbox and hides deleteAll button
     */
    const removeDeleteAllBtn = () => {
        if (projectItemsSelector.checked) {
            projectItemsSelector.checked = false;
            deleteSelectedBtn.classList.toggle("show");
        } else if (deleteSelectedBtn.classList.contains("show")) {
            deleteSelectedBtn.classList.remove("show");
        }
    };

    sortBy.addEventListener("change", (e) => {
        let todos = [];
        if (showAllTasksDiv.classList.contains("selected")) {
            todos = Todos.findAll();
        } else {
            const selectedProjectId = document.querySelector(
                "#projects__list button.active",
            ).dataset.projectId;
            todos = Todos.findAllByProject(selectedProjectId);
        }
        const projectItemsContainer = document.querySelector(
            ".project-items__todos",
        );
        projectItemsContainer.innerHTML = "";

        sortTodosBy(todos, e.target.value);

        createTodos(projectItemsContainer, todos);
    });

    createEditProjectDialogControls();
    editTodoDialogControls();
    createTodoDialogControls();
    confirmDeleteDialogControls();
    renderProjects();
    renderProjectTitleAndItems();
    appSearch();
    projectsButtonHelper();
    toggleMenu();
    selectAllItems();
    deleteSelectedItems();
    closeDialogOnOutsideClick();
    showAllTasks();
})();
