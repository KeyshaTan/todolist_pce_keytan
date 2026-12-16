document.addEventListener("DOMContentLoaded", () => {
    const startPage = document.getElementById("start-page");
    const appPage = document.getElementById("app-page");
    const makeBtn = document.getElementById("make-btn");
    const viewBtn = document.getElementById("view-btn");

    const windowFrame = document.querySelector(".window-frame");
    const windowTitle = document.getElementById("window-title");
    const closeBtn = document.getElementById("close-btn");

    const makeView = document.getElementById("make-view");
    const viewPanel = document.getElementById("view-panel");
    const backToMenuBtn = document.getElementById("back-to-menu-btn");

    const progressText = document.getElementById("progress-text");
    const progressTrack = document.querySelector(".retro-progress-track");
    const progressFill = document.getElementById("retro-progress-fill");
    const starConfettiLayer = document.getElementById("star-confetti-layer");

    const listNameInput = document.getElementById("list-name-input");
    const taskInput = document.getElementById("task-input");
    const taskDescInput = document.getElementById("task-desc-input");
    const addTaskBtn = document.getElementById("add-task-btn");
    const searchToggleBtn = document.getElementById("search-toggle-btn");
    const searchBarWrap = document.getElementById("search-bar-wrap");
    const searchInput = document.getElementById("task-search-input");

    const taskListEl = document.getElementById("task-list");
    const saveListBtn = document.getElementById("save-list-btn");
    const makeStatus = document.getElementById("make-status");

    const savedListsContainer = document.getElementById("saved-lists-container");
    const viewStatus = document.getElementById("view-status");

    const SAVED_LISTS_KEY = "retro_saved_todo_lists_v1";
    const STAR_GRAY_SRC = "./images/Star Abu.png";
    const STAR_YELLOW_SRC = "./images/Star Kuning.png";

    let currentTasks = [];
    let activeSavedListId = null;
    let editingTaskId = null;
    let lastAnimatedTaskId = null;
    let wasFullCompleted = false;

    function createId() {
        return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    }

    function createIconElement(faClasses) {
        const icon = document.createElement("i");
        icon.className = faClasses;
        icon.setAttribute("aria-hidden", "true");
        return icon;
    }

    function createStarCheckImage(completed, className = "star-check-img") {
        const img = document.createElement("img");
        img.src = completed ? STAR_YELLOW_SRC : STAR_GRAY_SRC;
        img.alt = completed ? "Bintang kuning selesai" : "Bintang abu-abu belum selesai";
        img.className = className;
        return img;
    }

    function createStarSvg(size) {
        const svgNS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(svgNS, "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("width", String(size));
        svg.setAttribute("height", String(size));

        const polygon = document.createElementNS(svgNS, "polygon");
        polygon.setAttribute(
            "points",
            "12,1.5 14.9,8.5 22.5,9.1 16.7,14.1 18.5,21.5 12,17.5 5.5,21.5 7.3,14.1 1.5,9.1 9.1,8.5"
        );
        polygon.setAttribute("fill", "#ffffff");
        polygon.setAttribute("stroke", "#ffffff");
        polygon.setAttribute("stroke-width", "1");

        svg.appendChild(polygon);
        return svg;
    }

    function spawnWhiteStarConfetti() {
        const layer = starConfettiLayer || document.getElementById("star-confetti-layer");
        if (!layer) return;

        const rect = windowFrame ? windowFrame.getBoundingClientRect() : null;
        const centerX = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
        const centerY = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;

        const totalStars = 40;

        for (let i = 0; i < totalStars; i += 1) {
            const size = Math.floor(18 + Math.random() * 14);
            const star = document.createElement("div");
            star.className = "confetti-star";
            star.style.width = `${size}px`;
            star.style.height = `${size}px`;

            const angle = (Math.PI * 2 * i) / totalStars + (Math.random() * 0.3 - 0.15);
            const startRadiusX = rect ? rect.width * 0.38 : 140;
            const startRadiusY = rect ? rect.height * 0.32 : 110;

            const startX = centerX + Math.cos(angle) * startRadiusX - size / 2;
            const startY = centerY + Math.sin(angle) * startRadiusY - size / 2;

            star.style.left = `${startX}px`;
            star.style.top = `${startY}px`;
            star.appendChild(createStarSvg(size));

            const burstDist = 140 + Math.random() * 210;
            const moveX = Math.cos(angle) * burstDist;
            const moveY = Math.sin(angle) * burstDist - 30;
            const rotDeg = Math.floor(Math.random() * 360 - 180);
            const duration = Math.floor(1100 + Math.random() * 500);

            layer.appendChild(star);

            const animation = star.animate(
                [
                    { transform: "translate3d(0px, 0px, 0px) scale(0.4) rotate(0deg)", opacity: 0.2 },
                    {
                        transform: `translate3d(${(moveX * 0.45).toFixed(1)}px, ${(moveY * 0.45).toFixed(1)}px, 0px) scale(1.2) rotate(${(rotDeg * 0.5).toFixed(0)}deg)`,
                        opacity: 1,
                        offset: 0.25
                    },
                    {
                        transform: `translate3d(${moveX.toFixed(1)}px, ${(moveY + 60).toFixed(1)}px, 0px) scale(0.7) rotate(${rotDeg}deg)`,
                        opacity: 0
                    }
                ],
                {
                    duration,
                    easing: "cubic-bezier(0.16, 0.88, 0.32, 1)",
                    fill: "forwards"
                }
            );

            animation.onfinish = () => {
                star.remove();
            };
        }
    }

    function updateProgressBar() {
        const total = currentTasks.length;
        const completedCount = currentTasks.filter((t) => t.completed).length;
        const percent = total === 0 ? 0 : Math.round((completedCount / total) * 100);
        const isFull = total > 0 && completedCount === total;

        if (progressText) {
            progressText.textContent = `${completedCount}/${total} (${percent}%)`;
        }
        if (progressFill) {
            progressFill.style.width = `${percent}%`;
            progressFill.classList.toggle("complete", isFull);
        }
        if (progressTrack) {
            progressTrack.setAttribute("aria-valuenow", String(percent));
        }

        if (isFull && !wasFullCompleted) {
            spawnWhiteStarConfetti();
        }
        wasFullCompleted = isFull;
    }

    function getSavedLists() {
        try {
            const raw = localStorage.getItem(SAVED_LISTS_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (err) {
            return [];
        }
    }

    function setSavedLists(lists) {
        try {
            localStorage.setItem(SAVED_LISTS_KEY, JSON.stringify(lists));
        } catch (err) {
            if (makeStatus) makeStatus.textContent = "Gagal menyimpan ke penyimpanan browser.";
        }
    }

    function goToStartPage() {
        if (appPage) appPage.classList.remove("active");
        if (startPage) startPage.classList.add("active");
        editingTaskId = null;
        lastAnimatedTaskId = null;
        if (makeStatus) makeStatus.textContent = "";
        if (viewStatus) viewStatus.textContent = "";
    }

    function openMakeMode(existingList = null) {
        if (startPage) startPage.classList.remove("active");
        if (appPage) appPage.classList.add("active");

        if (makeView) makeView.classList.remove("hidden");
        if (viewPanel) viewPanel.classList.add("hidden");
        if (windowTitle) windowTitle.textContent = "To Do List - Make";
        editingTaskId = null;
        lastAnimatedTaskId = null;

        if (existingList) {
            activeSavedListId = existingList.id;
            if (listNameInput) listNameInput.value = existingList.name;
            currentTasks = existingList.tasks.map((t) => ({
                ...t,
                description: t.description || ""
            }));
            if (makeStatus) makeStatus.textContent = `Mengedit "${existingList.name}"`;
        } else {
            activeSavedListId = null;
            if (listNameInput) listNameInput.value = "";
            currentTasks = [];
            if (makeStatus) makeStatus.textContent = "";
        }

        const total = currentTasks.length;
        const done = currentTasks.filter((t) => t.completed).length;
        wasFullCompleted = total > 0 && done === total;

        if (taskInput) taskInput.value = "";
        if (taskDescInput) taskDescInput.value = "";
        if (searchInput) searchInput.value = "";
        renderCurrentTasks();
        if (listNameInput) listNameInput.focus();
    }

    function openViewMode() {
        if (startPage) startPage.classList.remove("active");
        if (appPage) appPage.classList.add("active");

        if (makeView) makeView.classList.add("hidden");
        if (viewPanel) viewPanel.classList.remove("hidden");
        if (windowTitle) windowTitle.textContent = "To Do List - View";
        editingTaskId = null;
        if (viewStatus) viewStatus.textContent = "";

        renderSavedLists();
    }

    function addTask() {
        if (!taskInput) return;
        const title = taskInput.value.trim();
        const description = taskDescInput ? taskDescInput.value.trim() : "";

        if (!title) {
            taskInput.focus();
            if (makeStatus) makeStatus.textContent = "Tulis task dulu lalu tekan + atau Enter.";
            return;
        }

        currentTasks.push({
            id: createId(),
            title,
            description,
            completed: false
        });

        taskInput.value = "";
        if (taskDescInput) taskDescInput.value = "";
        renderCurrentTasks();
        if (makeStatus) makeStatus.textContent = "Task ditambahkan.";
    }

    function toggleCurrentTask(id) {
        let nowCompleted = false;
        currentTasks = currentTasks.map((task) => {
            if (task.id !== id) return task;
            nowCompleted = !task.completed;
            return { ...task, completed: nowCompleted };
        });
        lastAnimatedTaskId = nowCompleted ? id : null;
        renderCurrentTasks();
    }

    function startEditTask(id) {
        editingTaskId = id;
        renderCurrentTasks();
        const activeInput = taskListEl ? taskListEl.querySelector(".task-edit-input") : null;
        if (activeInput) {
            activeInput.focus();
            activeInput.select();
        }
    }

    function commitEditTask(id, nextTitle, nextDescription) {
        const cleaned = nextTitle.trim();
        const cleanedDesc = (nextDescription || "").trim();
        if (cleaned) {
            currentTasks = currentTasks.map((task) =>
                task.id === id
                    ? { ...task, title: cleaned, description: cleanedDesc }
                    : task
            );
            if (makeStatus) makeStatus.textContent = "Task diperbarui.";
        }
        editingTaskId = null;
        renderCurrentTasks();
    }

    function deleteCurrentTask(id) {
        if (editingTaskId === id) {
            editingTaskId = null;
        }
        currentTasks = currentTasks.filter((task) => task.id !== id);
        renderCurrentTasks();
    }

    function renderCurrentTasks() {
        updateProgressBar();
        if (!taskListEl) return;

        const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
        const filtered = currentTasks.filter((task) => {
            const matchTitle = task.title.toLowerCase().includes(query);
            const matchDesc = (task.description || "").toLowerCase().includes(query);
            return matchTitle || matchDesc;
        });

        taskListEl.innerHTML = "";

        filtered.forEach((task) => {
            const isJustChecked = lastAnimatedTaskId === task.id && task.completed;

            const li = document.createElement("li");
            li.className = `task-item ${task.completed ? "completed" : ""} ${isJustChecked ? "just-checked" : ""}`;

            if (isJustChecked) {
                setTimeout(() => {
                    li.classList.remove("just-checked");
                }, 420);
            }

            if (editingTaskId === task.id) {
                const editFields = document.createElement("div");
                editFields.className = "task-edit-fields";

                const editInput = document.createElement("input");
                editInput.type = "text";
                editInput.className = "task-edit-input";
                editInput.value = task.title;

                const editDescInput = document.createElement("input");
                editDescInput.type = "text";
                editDescInput.className = "task-edit-desc-input";
                editDescInput.value = task.description || "";
                editDescInput.placeholder = "Deskripsi task (opsional)...";

                let isFinished = false;
                const finishEdit = () => {
                    if (isFinished) return;
                    isFinished = true;
                    commitEditTask(task.id, editInput.value, editDescInput.value);
                };

                const handleKeydown = (e) => {
                    if (e.key === "Enter") {
                        e.preventDefault();
                        finishEdit();
                    } else if (e.key === "Escape") {
                        isFinished = true;
                        editingTaskId = null;
                        renderCurrentTasks();
                    }
                };

                editInput.addEventListener("keydown", handleKeydown);
                editDescInput.addEventListener("keydown", handleKeydown);

                editFields.append(editInput, editDescInput);

                const saveIconBtn = document.createElement("button");
                saveIconBtn.type = "button";
                saveIconBtn.className = "edit-btn";
                saveIconBtn.title = "Simpan perubahan task";
                saveIconBtn.setAttribute("aria-label", "Simpan perubahan task");
                saveIconBtn.appendChild(createIconElement("fa-solid fa-check"));
                saveIconBtn.addEventListener("click", finishEdit);

                li.append(editFields, saveIconBtn);
                taskListEl.appendChild(li);
                return;
            }

            const mainWrap = document.createElement("div");
            mainWrap.className = "task-main";

            const label = document.createElement("label");
            label.className = "task-label";

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.className = "task-checkbox";
            checkbox.checked = task.completed;
            checkbox.addEventListener("change", () => toggleCurrentTask(task.id));

            const starSpan = document.createElement("span");
            starSpan.className = "star-check";
            starSpan.appendChild(createStarCheckImage(task.completed, "star-check-img"));

            label.append(checkbox, starSpan);

            const contentWrap = document.createElement("div");
            contentWrap.className = "task-content";

            const textSpan = document.createElement("span");
            textSpan.className = "task-text";
            textSpan.textContent = task.title;
            textSpan.title = "Klik dua kali untuk edit task";
            textSpan.addEventListener("dblclick", (e) => {
                e.preventDefault();
                startEditTask(task.id);
            });

            contentWrap.appendChild(textSpan);

            if (task.description) {
                const descSpan = document.createElement("span");
                descSpan.className = "task-desc";
                descSpan.textContent = task.description;
                contentWrap.appendChild(descSpan);
            }

            mainWrap.append(label, contentWrap);

            const actions = document.createElement("div");
            actions.className = "task-actions";

            const editBtn = document.createElement("button");
            editBtn.type = "button";
            editBtn.className = "edit-btn";
            editBtn.title = "Edit task";
            editBtn.setAttribute("aria-label", `Edit ${task.title}`);
            editBtn.appendChild(createIconElement("fa-solid fa-pen"));
            editBtn.addEventListener("click", () => startEditTask(task.id));

            const delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.className = "delete-btn";
            delBtn.title = "Hapus task";
            delBtn.setAttribute("aria-label", `Hapus ${task.title}`);
            delBtn.appendChild(createIconElement("fa-solid fa-trash"));
            delBtn.addEventListener("click", () => deleteCurrentTask(task.id));

            actions.append(editBtn, delBtn);
            li.append(mainWrap, actions);
            taskListEl.appendChild(li);
        });

        lastAnimatedTaskId = null;
    }

    function saveCurrentList() {
        if (currentTasks.length === 0) {
            if (makeStatus) makeStatus.textContent = "Tambahkan minimal 1 task sebelum menyimpan list.";
            return;
        }

        const lists = getSavedLists();
        const customName = listNameInput ? listNameInput.value.trim() : "";
        const finalName = customName || `List #${lists.length + 1}`;
        if (listNameInput) listNameInput.value = finalName;

        if (activeSavedListId) {
            const updated = lists.map((item) =>
                item.id === activeSavedListId
                    ? {
                        ...item,
                        name: finalName,
                        tasks: currentTasks.map((t) => ({ ...t })),
                        updatedAt: new Date().toLocaleString("id-ID")
                    }
                    : item
            );
            setSavedLists(updated);
            if (makeStatus) makeStatus.textContent = `Perubahan "${finalName}" tersimpan!`;
            return;
        }

        const newList = {
            id: createId(),
            name: finalName,
            tasks: currentTasks.map((t) => ({ ...t })),
            updatedAt: new Date().toLocaleString("id-ID")
        };

        lists.unshift(newList);
        activeSavedListId = newList.id;
        setSavedLists(lists);
        if (makeStatus) makeStatus.textContent = `List "${finalName}" tersimpan!`;
    }

    function toggleSavedTaskCompletion(listId, taskId) {
        const lists = getSavedLists().map((list) => {
            if (list.id !== listId) return list;
            return {
                ...list,
                tasks: list.tasks.map((t) =>
                    t.id === taskId ? { ...t, completed: !t.completed } : t
                ),
                updatedAt: new Date().toLocaleString("id-ID")
            };
        });
        setSavedLists(lists);
        renderSavedLists();
        if (viewStatus) viewStatus.textContent = "Status task diperbarui.";
    }

    function deleteSavedList(listId) {
        if (activeSavedListId === listId) {
            activeSavedListId = null;
        }
        const remaining = getSavedLists().filter((list) => list.id !== listId);
        setSavedLists(remaining);
        renderSavedLists();
        if (viewStatus) viewStatus.textContent = "List dihapus.";
    }

    function renderSavedLists() {
        if (!savedListsContainer) return;
        const lists = getSavedLists();
        savedListsContainer.innerHTML = "";

        if (lists.length === 0) {
            const p = document.createElement("p");
            p.className = "empty-hint";
            p.textContent = "Belum ada list yang tersimpan. Klik Make untuk membuat list baru.";
            savedListsContainer.appendChild(p);
            return;
        }

        lists.forEach((list) => {
            const card = document.createElement("div");
            card.className = "saved-list-card";

            const header = document.createElement("div");
            header.className = "saved-list-header";

            const title = document.createElement("span");
            title.className = "saved-list-title";
            title.textContent = `${list.name} (${list.tasks.length} task)`;

            const actions = document.createElement("div");
            actions.className = "saved-list-actions";

            const openBtn = document.createElement("button");
            openBtn.type = "button";
            openBtn.className = "retro-btn small-btn";
            openBtn.textContent = "Edit";
            openBtn.addEventListener("click", () => openMakeMode(list));

            const delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.className = "retro-btn small-btn";
            delBtn.textContent = "Hapus";
            delBtn.addEventListener("click", () => deleteSavedList(list.id));

            actions.append(openBtn, delBtn);
            header.append(title, actions);

            const ul = document.createElement("ul");
            ul.className = "saved-preview-items";

            list.tasks.forEach((task) => {
                const li = document.createElement("li");
                li.className = `saved-preview-item ${task.completed ? "completed" : ""}`;

                const row = document.createElement("div");
                row.className = "saved-preview-row";

                const checkBtn = document.createElement("button");
                checkBtn.type = "button";
                checkBtn.className = "saved-star-btn";
                checkBtn.title = task.completed ? "Tandai belum selesai" : "Tandai selesai";
                checkBtn.appendChild(createStarCheckImage(task.completed, "saved-star-img"));
                checkBtn.addEventListener("click", () =>
                    toggleSavedTaskCompletion(list.id, task.id)
                );

                const span = document.createElement("span");
                span.textContent = task.title;

                row.append(checkBtn, span);
                li.appendChild(row);

                if (task.description) {
                    const descSpan = document.createElement("span");
                    descSpan.className = "saved-desc-text";
                    descSpan.textContent = task.description;
                    li.appendChild(descSpan);
                }

                ul.appendChild(li);
            });

            card.append(header, ul);
            savedListsContainer.appendChild(card);
        });
    }

    if (makeBtn) makeBtn.addEventListener("click", () => openMakeMode(null));
    if (viewBtn) viewBtn.addEventListener("click", openViewMode);
    if (backToMenuBtn) backToMenuBtn.addEventListener("click", goToStartPage);
    if (closeBtn) closeBtn.addEventListener("click", goToStartPage);

    if (addTaskBtn) addTaskBtn.addEventListener("click", addTask);

    const handleAddKeydown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            addTask();
        }
    };
    if (taskInput) taskInput.addEventListener("keydown", handleAddKeydown);
    if (taskDescInput) taskDescInput.addEventListener("keydown", handleAddKeydown);

    if (searchToggleBtn) {
        searchToggleBtn.addEventListener("click", () => {
            if (!searchBarWrap || !searchInput) return;
            searchBarWrap.classList.toggle("hidden");
            if (!searchBarWrap.classList.contains("hidden")) {
                searchInput.focus();
            } else {
                searchInput.value = "";
                renderCurrentTasks();
            }
        });
    }

    if (searchInput) searchInput.addEventListener("input", renderCurrentTasks);
    if (saveListBtn) saveListBtn.addEventListener("click", saveCurrentList);
});