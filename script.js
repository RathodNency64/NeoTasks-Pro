
let tasks = JSON.parse(localStorage.getItem("NeoTasks_Data")) || [];
let editId = null;
let deleteId = null;
let currentFilter = 'all';

document.getElementById("dateDisplay").innerText = new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'short' });

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    document.querySelector('.theme-toggle').innerHTML = isDark ? '<i class="fa-solid fa-sun"></i> Light Mode' : '<i class="fa-solid fa-moon"></i> Dark Mode';
}

function setFilter(f, btn) {
    currentFilter = f;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    Render();
}

function openTaskModal(id = null) {
    editId = id;
    resetError();
    if (id) {
        let t = tasks.find(x => x.id === id);
        document.getElementById("modalTitle").innerText = "Edit Milestone";
        document.getElementById("taskIn").value = t.txt;
        document.getElementById("priorityIn").value = t.priority;
        document.getElementById("dateIn").value = t.due || "";
    } else {
        document.getElementById("modalTitle").innerText = "New Milestone";
        document.getElementById("taskIn").value = "";
        document.getElementById("dateIn").value = "";
    }
    document.getElementById("taskModal").classList.add('active');
}

function openDeleteModal(id) {
    deleteId = id;
    document.getElementById("confirmDelBtn").onclick = () => {
        tasks = tasks.filter(x => x.id !== deleteId);
        closeModals();
        Render();
    };
    document.getElementById("deleteModal").classList.add('active');
}

function closeModals() {
    document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
    resetError();
}

function resetError() {
    document.getElementById("errorMsg").style.display = "none";
    document.getElementById("taskIn").style.borderColor = "var(--border)";
}

function SaveTask() {
    let val = document.getElementById("taskIn").value.trim();
    let prio = document.getElementById("priorityIn").value;
    let due = document.getElementById("dateIn").value;
    let errorEl = document.getElementById("errorMsg");

    if (!val) return;

    let isDuplicate = tasks.some(t => t.txt.toLowerCase() === val.toLowerCase() && t.id !== editId);
    if (isDuplicate) {
        errorEl.style.display = "block";
        document.getElementById("taskIn").style.borderColor = "var(--danger)";
        return;
    }

    if (editId) {
        let t = tasks.find(x => x.id === editId);
        t.txt = val; t.priority = prio; t.due = due;
    } else {
        tasks.push({ id: Date.now(), txt: val, done: false, priority: prio, due: due });
    }
    closeModals(); Render();
}

function Render() {
    let query = document.getElementById("searchInput").value.toLowerCase();
    let list = document.getElementById("taskList");
    let filtered = tasks.filter(t => {
        let matchSearch = t.txt.toLowerCase().includes(query);
        if (currentFilter === 'completed') return matchSearch && t.done;
        if (currentFilter === 'pending') return matchSearch && !t.done;
        return matchSearch;
    });

    if (filtered.length === 0) {
        list.innerHTML = `<div class="empty-state"><i class="fa-solid fa-rocket" style="font-size:45px; opacity:0.2; margin-bottom:15px; display:block;"></i>No tasks found. 🚀</div>`;
    } else {
        list.innerHTML = filtered.map(t => `
                <div class="task-card">
                    <div class="checkbox ${t.done ? 'done' : ''}" onclick="Toggle(${t.id})">${t.done ? '<i class="fa-solid fa-check"></i>' : ''}</div>
                    <div class="task-info">
                        <h3 style="${t.done ? 'text-decoration:line-through; opacity:0.5' : ''}">${t.txt}</h3>
                        <div class="meta"><span class="priority-dot p-${t.priority}"></span> ${t.priority} ${t.due ? '• Due: ' + t.due : '• No Deadline'}</div>
                    </div>
                    <div class="actions">
                        <i class="fa-solid fa-pen-to-square" onclick="openTaskModal(${t.id})"></i>
                        <i class="fa-solid fa-trash" onclick="openDeleteModal(${t.id})"></i>
                    </div>
                </div>
            `).join('');
    }
    localStorage.setItem("NeoTasks_Data", JSON.stringify(tasks));
}

function Toggle(id) { let t = tasks.find(x => x.id === id); t.done = !t.done; Render(); }
Render();
