document.addEventListener('DOMContentLoaded', () => {

    const taskInput = document.getElementById('task-input');
    const addBtn = document.getElementById('add-btn');
    const taskList = document.getElementById('task-list');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const taskCount = document.getElementById('task-count');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const dateDisplay = document.getElementById('date-display');

    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';

    init();

    function init() {
        displayDate();
        renderTasks();
        setupEventListeners();
    }

    function setupEventListeners() {
        addBtn.addEventListener('click', addTask);
        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                addTask();
            }
        });

        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                currentFilter = btn.dataset.filter;
                renderTasks();
            });
        });
        clearCompletedBtn.addEventListener('click', clearCompleted);
    }

    function displayDate() {
        const options = { weekday: 'long', month: 'long', day: 'numeric' };
        const today = new Date();
        dateDisplay.textContent = today.toLocaleDateString('en-US', options);
    }

    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
        updateStats();
    }

    function addTask() {
        const text = taskInput.value.trim();

        if (text !== '') {
            const newTask = {
                id: Date.now().toString(),
                text: text,
                completed: false
            };

            tasks.push(newTask);
            saveTasks();

            renderTasks();

            taskInput.value = '';
            taskInput.focus();
        }
    }

    function toggleTask(id) {
        const taskIndex = tasks.findIndex(t => t.id === id);
        if (taskIndex > -1) {
            tasks[taskIndex].completed = !tasks[taskIndex].completed;
            saveTasks();

            if (currentFilter === 'active' && tasks[taskIndex].completed) {
                renderTasks();
            } else if (currentFilter === 'completed' && !tasks[taskIndex].completed) {
                renderTasks();
            } else {
                const taskEl = document.querySelector(`[data-id="${id}"]`);
                if (taskEl) {
                    taskEl.classList.toggle('completed');
                }
            }
        }
    }

    function deleteTask(id, element) {
        element.classList.add('removing');

        setTimeout(() => {
            tasks = tasks.filter(t => t.id !== id);
            saveTasks();
            element.remove();
        }, 300);
    }

    function clearCompleted() {
        const completedElements = document.querySelectorAll('.task-item.completed');
        completedElements.forEach(el => el.classList.add('removing'));

        setTimeout(() => {
            tasks = tasks.filter(t => !t.completed);
            saveTasks();
            renderTasks();
        }, 300);
    }

    function createTaskElement(task, prepend = false) {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.dataset.id = task.id;

        li.innerHTML = `
            <div class="task-content">
                <div class="custom-checkbox">
                    <i class="fas fa-check"></i>
                </div>
                <span class="task-text">${escapeHTML(task.text)}</span>
            </div>
            <button class="delete-btn" aria-label="Delete task">
                <i class="fas fa-trash-alt"></i>
            </button>
        `;

        const contentDiv = li.querySelector('.task-content');
        const deleteBtn = li.querySelector('.delete-btn');

        contentDiv.addEventListener('click', () => toggleTask(task.id));
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            deleteTask(task.id, li);
        });

        if (prepend) {
            taskList.prepend(li);
        } else {
            taskList.appendChild(li);
        }
    }

    function renderTasks() {
        taskList.innerHTML = '';

        let filteredTasks = tasks;

        if (currentFilter === 'active') {
            filteredTasks = tasks.filter(t => !t.completed);
        } else if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(t => t.completed);
        }

        [...filteredTasks].reverse().forEach(task => createTaskElement(task));

        updateStats();
    }

    function updateStats() {
        const activeCount = tasks.filter(t => !t.completed).length;
        taskCount.textContent = `${activeCount} task${activeCount !== 1 ? 's' : ''} left`;

        const hasCompleted = tasks.some(t => t.completed);
        clearCompletedBtn.style.display = hasCompleted ? 'block' : 'none';

        if (tasks.length === 0) {
            taskList.innerHTML = `
                <li style="text-align: center; color: var(--text-muted); padding: 20px; list-style: none;">
                    No tasks yet. Add one!
                </li>
            `;
        } else if (currentFilter === 'active' && activeCount === 0) {
            taskList.innerHTML = `
                <li style="text-align: center; color: var(--text-muted); padding: 20px; list-style: none;">
                    No active tasks. You're all caught up!
                </li>
            `;
        } else if (currentFilter === 'completed' && tasks.length === activeCount) {
            taskList.innerHTML = `
                <li style="text-align: center; color: var(--text-muted); padding: 20px; list-style: none;">
                    No completed tasks yet.
                </li>
            `;
        }
    }

    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});
