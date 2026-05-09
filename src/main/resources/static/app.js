const API_BASE = "/api/courses";

const courseForm = document.getElementById("courseForm");
const courseIdInput = document.getElementById("courseId");
const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const teacherInput = document.getElementById("teacher");
const priceInput = document.getElementById("price");
const durationHoursInput = document.getElementById("durationHours");
const activeInput = document.getElementById("active");
const submitButton = document.getElementById("submitButton");
const cancelEditButton = document.getElementById("cancelEditButton");
const formTitle = document.getElementById("formTitle");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const searchButton = document.getElementById("searchButton");
const resetFiltersButton = document.getElementById("resetFiltersButton");
const coursesTableBody = document.getElementById("coursesTableBody");
const messageBox = document.getElementById("messageBox");

const totalCoursesElement = document.getElementById("totalCourses");
const activeCoursesElement = document.getElementById("activeCourses");
const inactiveCoursesElement = document.getElementById("inactiveCourses");
const averagePriceElement = document.getElementById("averagePrice");

let coursesCache = [];

document.addEventListener("DOMContentLoaded", function () {
    bindEvents();
    refreshPageData();
});

function bindEvents() {
    courseForm.addEventListener("submit", handleFormSubmit);
    cancelEditButton.addEventListener("click", resetForm);
    searchButton.addEventListener("click", loadCourses);
    resetFiltersButton.addEventListener("click", resetFilters);
    statusFilter.addEventListener("change", loadCourses);

    searchInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            event.preventDefault();
            loadCourses();
        }
    });
}

// После каждой CRUD-операции обновляем и таблицу, и карточки статистики.
async function refreshPageData() {
    await Promise.all([loadCourses(), loadStats()]);
}

async function loadCourses() {
    try {
        const query = new URLSearchParams();
        const searchValue = searchInput.value.trim();
        const activeValue = statusFilter.value;

        if (searchValue) {
            query.append("search", searchValue);
        }

        if (activeValue !== "") {
            query.append("active", activeValue);
        }

        const response = await fetch(query.toString() ? API_BASE + "?" + query.toString() : API_BASE);
        await ensureSuccess(response);

        coursesCache = await response.json();
        renderCourses(coursesCache);
    } catch (error) {
        showMessage(error.message, "error");
        renderCourses([]);
    }
}

async function loadStats() {
    try {
        const response = await fetch(API_BASE + "/stats");
        await ensureSuccess(response);

        const stats = await response.json();
        totalCoursesElement.textContent = stats.totalCourses;
        activeCoursesElement.textContent = stats.activeCourses;
        inactiveCoursesElement.textContent = stats.inactiveCourses;
        averagePriceElement.textContent = formatCurrency(stats.averagePrice);
    } catch (error) {
        showMessage(error.message, "error");
    }
}

function renderCourses(courses) {
    if (!courses.length) {
        coursesTableBody.innerHTML = '<tr><td colspan="8" class="empty-row">Курсы не найдены. Попробуйте изменить фильтр или добавить новый курс.</td></tr>';
        return;
    }

    coursesTableBody.innerHTML = courses.map(function (course) {
        return `
            <tr>
                <td>${course.id}</td>
                <td class="course-title-cell">
                    <strong>${escapeHtml(course.title)}</strong>
                    <span>${escapeHtml(course.description || "Описание не указано")}</span>
                </td>
                <td>${escapeHtml(course.teacher)}</td>
                <td>${formatCurrency(course.price)}</td>
                <td>${course.durationHours}</td>
                <td>
                    <span class="status-badge ${course.active ? "status-badge--active" : "status-badge--inactive"}">
                        ${course.active ? "Активен" : "Неактивен"}
                    </span>
                </td>
                <td>${formatDate(course.createdAt)}</td>
                <td>
                    <div class="table-actions">
                        <button type="button" class="btn btn-edit" onclick="startEdit(${course.id})">Редактировать</button>
                        <button type="button" class="btn btn-delete" onclick="deleteCourse(${course.id})">Удалить</button>
                    </div>
                </td>
            </tr>
        `;
    }).join("");
}

async function handleFormSubmit(event) {
    event.preventDefault();

    const courseId = courseIdInput.value;
    const payload = {
        title: titleInput.value.trim(),
        description: descriptionInput.value.trim(),
        teacher: teacherInput.value.trim(),
        price: Number(priceInput.value),
        durationHours: Number(durationHoursInput.value),
        active: activeInput.checked
    };

    const isEditMode = Boolean(courseId);
    const url = isEditMode ? API_BASE + "/" + courseId : API_BASE;
    const method = isEditMode ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        await ensureSuccess(response);

        showMessage(isEditMode ? "Курс успешно обновлен" : "Курс успешно создан", "success");
        resetForm();
        await refreshPageData();
    } catch (error) {
        showMessage(error.message, "error");
    }
}

function startEdit(courseId) {
    const course = coursesCache.find(function (item) {
        return item.id === courseId;
    });

    if (!course) {
        showMessage("Не удалось найти курс для редактирования", "error");
        return;
    }

    courseIdInput.value = course.id;
    titleInput.value = course.title;
    descriptionInput.value = course.description || "";
    teacherInput.value = course.teacher;
    priceInput.value = course.price;
    durationHoursInput.value = course.durationHours;
    activeInput.checked = course.active;

    formTitle.textContent = "Редактировать курс";
    submitButton.textContent = "Сохранить изменения";
    cancelEditButton.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

async function deleteCourse(courseId) {
    if (!window.confirm("Удалить курс с id " + courseId + "?")) {
        return;
    }

    try {
        const response = await fetch(API_BASE + "/" + courseId, {
            method: "DELETE"
        });

        await ensureSuccess(response);

        if (String(courseIdInput.value) === String(courseId)) {
            resetForm();
        }

        showMessage("Курс успешно удален", "success");
        await refreshPageData();
    } catch (error) {
        showMessage(error.message, "error");
    }
}

function resetForm() {
    courseForm.reset();
    courseIdInput.value = "";
    activeInput.checked = true;
    formTitle.textContent = "Добавить новый курс";
    submitButton.textContent = "Сохранить курс";
    cancelEditButton.classList.add("hidden");
}

function resetFilters() {
    searchInput.value = "";
    statusFilter.value = "";
    loadCourses();
}

function showMessage(message, type) {
    messageBox.textContent = message;
    messageBox.className = "message-box";
    messageBox.classList.add(type === "success" ? "message-box--success" : "message-box--error");
    messageBox.classList.remove("hidden");

    window.clearTimeout(showMessage.timeoutId);
    showMessage.timeoutId = window.setTimeout(function () {
        messageBox.classList.add("hidden");
    }, 4000);
}

async function ensureSuccess(response) {
    if (response.ok) {
        return;
    }

    let errorMessage = "Произошла ошибка при обращении к серверу";

    try {
        const errorBody = await response.json();

        if (errorBody.validationErrors) {
            errorMessage = Object.values(errorBody.validationErrors).join("; ");
        } else if (errorBody.message) {
            errorMessage = errorBody.message;
        }
    } catch (ignored) {
        errorMessage = response.status + " " + response.statusText;
    }

    throw new Error(errorMessage);
}

function formatCurrency(value) {
    const number = Number(value || 0);
    return number.toFixed(2) + " BYN";
}

function formatDate(value) {
    if (!value) {
        return "Не указано";
    }

    return value.replace("T", " ");
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

