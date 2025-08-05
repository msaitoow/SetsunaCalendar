document.addEventListener('DOMContentLoaded', function() {
    const calendarEl = document.getElementById('calendar');
    const monthYearEl = document.getElementById('month-year');
    const prevBtn = document.getElementById('prev-month');
    const nextBtn = document.getElementById('next-month');
    const eventForm = document.querySelector('#event-form form');
    const eventDateInput = document.getElementById('event-date');
    const eventTitleInput = document.getElementById('event-title');
    const eventLocationInput = document.getElementById('event-location');
    const eventTimeInput = document.getElementById('event-time');
    const eventDescriptionInput = document.getElementById('event-description');
    const eventCategoryInput = document.getElementById('event-category');
    const eventLinkInput = document.getElementById('event-link');

    // Modal elements
    const eventModal = document.getElementById('event-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalDate = document.getElementById('modal-date');
    const modalLocation = document.getElementById('modal-location');
    const modalTime = document.getElementById('modal-time');
    const modalDescription = document.getElementById('modal-description');
    const modalLinkButton = document.getElementById('modal-link-button');
    const closeButton = document.querySelector('.close-button');
    const editButton = document.getElementById('edit-event');
    const deleteButton = document.getElementById('delete-event');

    const API_BASE_URL = '/api/events'; // サーバーのAPIエンドポイントのベースURL

    const today = new Date();
    let year = today.getFullYear();
    let month = today.getMonth();
    let events = []; // イベントデータはサーバーから取得する
    let currentEvent = null; // To store the event being viewed/edited

    // Check for edit mode
    const urlParams = new URLSearchParams(window.location.search);
    const isEditMode = urlParams.get('mode') === 'edit';

    // Hide/show edit elements based on mode
    const eventFormContainer = document.getElementById('event-form');
    const modalActions = document.querySelector('.modal-actions');

    if (!isEditMode) {
        eventFormContainer.style.display = 'none';
        if (modalActions) {
            modalActions.style.display = 'none';
        }
    }

    async function fetchEvents() {
        try {
            const response = await fetch(API_BASE_URL);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            events = data.map(event => {
                if (!event.id) {
                    event.id = Date.now() + Math.random(); // Fallback for events without ID
                }
                return event;
            });
            renderCalendar(year, month);
        } catch (error) {
            console.error('イベントの取得中にエラーが発生しました:', error);
            alert('イベントの読み込みに失敗しました。サーバーが起動しているか確認してください。');
        }
    }

    async function addEvent(newEvent) {
        try {
            const response = await fetch(API_BASE_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newEvent),
            });
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            await fetchEvents(); // イベントを再取得してカレンダーを更新
        } catch (error) {
            console.error('イベントの追加中にエラーが発生しました:', error);
            alert('イベントの追加に失敗しました。');
        }
    }

    async function updateEvent(updatedEvent) {
        try {
            const response = await fetch(`${API_BASE_URL}/${updatedEvent.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(updatedEvent),
            });
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            await fetchEvents(); // イベントを再取得してカレンダーを更新
        } catch (error) {
            console.error('イベントの更新中にエラーが発生しました:', error);
            alert('イベントの更新に失敗しました。');
        }
    }

    async function deleteEvent() {
        if (currentEvent && currentEvent.id !== undefined && currentEvent.id !== null && confirm('このイベントを削除しますか？')) {
            try {
                const response = await fetch(`${API_BASE_URL}/${currentEvent.id}`, {
                    method: 'DELETE',
                });
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                await fetchEvents(); // イベントを再取得してカレンダーを更新
                closeModal();
            } catch (error) {
                console.error('イベントの削除中にエラーが発生しました:', error);
                alert('イベントの削除に失敗しました。');
            }
        }
    }

    function renderCalendar(year, month) {
        calendarEl.innerHTML = ''; // Clear previous calendar
        monthYearEl.textContent = `${year}年 ${month + 1}月`;

        const firstDayOfMonth = new Date(year, month, 1);
        const lastDayOfMonth = new Date(year, month + 1, 0);
        const daysInMonth = lastDayOfMonth.getDate();
        const startDay = firstDayOfMonth.getDay();

        // Add day headers
        const daysOfWeek = ['日', '月', '火', '水', '木', '金', '土'];
        for (const day of daysOfWeek) {
            const dayEl = document.createElement('div');
            dayEl.classList.add('day', 'header');
            dayEl.textContent = day;
            calendarEl.appendChild(dayEl);
        }

        // Add empty days for the first week
        for (let i = 0; i < startDay; i++) {
            const emptyEl = document.createElement('div');
            emptyEl.classList.add('day');
            calendarEl.appendChild(emptyEl);
        }

        // Add days of the month
        for (let i = 1; i <= daysInMonth; i++) {
            const dayEl = document.createElement('div');
            dayEl.classList.add('day');
            dayEl.textContent = i;

            const currentDateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
            const dayEvents = events.filter(event => event.date === currentDateStr);

            if (dayEvents.length > 0) {
                for (const event of dayEvents) {
                    const eventEl = document.createElement('div');
                    eventEl.classList.add('event', `category-color-${event.category}`);
                    let eventHTML = `<strong>${event.title}</strong>`;
                    if (event.location) {
                        eventHTML += `<br><small>場所: ${event.location}</small>`;
                    }
                    if (event.time) {
                        eventHTML += `<br><small>時間: ${event.time}</small>`;
                    }
                    eventEl.innerHTML = eventHTML;

                    eventEl.addEventListener('click', () => openModal(event));

                    dayEl.appendChild(eventEl);
                }
            }

            calendarEl.appendChild(dayEl);
        }
    }

    function openModal(event) {
        currentEvent = event; // Store the event
        modalTitle.textContent = event.title;
        modalDate.textContent = `日付: ${event.date}`;
        modalLocation.textContent = event.location ? `場所: ${event.location}` : '';
        modalTime.textContent = event.time ? `時間: ${event.time}` : '';
        modalDescription.textContent = event.description ? `内容: ${event.description}` : '';

        if (event.link) {
            modalLinkButton.href = event.link;
            modalLinkButton.style.display = 'inline-block';
        } else {
            modalLinkButton.style.display = 'none';
        }

        eventModal.style.display = 'block';

        // Show/hide modal action buttons based on edit mode
        if (isEditMode) {
            if (modalActions) {
                modalActions.style.display = 'block';
            }
        } else {
            if (modalActions) {
                modalActions.style.display = 'none';
            }
        }
    }

    function closeModal() {
        eventModal.style.display = 'none';
        currentEvent = null; // Clear current event
    }

    function editEvent() {
        console.log('editEvent called. currentEvent:', currentEvent);
        if (currentEvent) {
            eventDateInput.value = currentEvent.date;
            eventTitleInput.value = currentEvent.title;
            eventLocationInput.value = currentEvent.location;
            eventTimeInput.value = currentEvent.time;
            eventDescriptionInput.value = currentEvent.description;
            eventCategoryInput.value = currentEvent.category;
            eventLinkInput.value = currentEvent.link || '';
            closeModal();
            // Find the index of the current event by its ID, ensuring type consistency
            const indexToEdit = events.findIndex(event => String(event.id) === String(currentEvent.id));
            eventForm.dataset.editingIndex = indexToEdit; // Store index for editing
            console.log('Editing index set to:', eventForm.dataset.editingIndex);
        }
    }

    eventForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        console.log('Form submitted.');
        const newEvent = {
            date: eventDateInput.value,
            title: eventTitleInput.value,
            location: eventLocationInput.value,
            time: eventTimeInput.value,
            description: eventDescriptionInput.value,
            category: eventCategoryInput.value,
            link: eventLinkInput.value,
        };

        const editingIndex = eventForm.dataset.editingIndex;
        console.log('Editing index:', editingIndex);

        if (editingIndex !== undefined && editingIndex !== '') {
            // Editing existing event
            console.log('Updating existing event at index:', editingIndex);
            newEvent.id = events[parseInt(editingIndex)].id; // Preserve original ID
            await updateEvent(newEvent);
            delete eventForm.dataset.editingIndex; // Clear editing flag
        } else {
            // Adding new event
            console.log('Adding new event.');
            await addEvent(newEvent);
        }

        eventForm.reset();
    });

    prevBtn.addEventListener('click', () => {
        month--;
        if (month < 0) {
            month = 11;
            year--;
        }
        renderCalendar(year, month);
    });

    nextBtn.addEventListener('click', () => {
        month++;
        if (month > 11) {
            month = 0;
            year++;
        }
        renderCalendar(year, month);
    });

    closeButton.addEventListener('click', closeModal);
    window.addEventListener('click', (event) => {
        if (event.target == eventModal) {
            closeModal();
        }
    });

    // Add event listeners for edit and delete buttons
    if (isEditMode) {
        editButton.addEventListener('click', editEvent);
        deleteButton.addEventListener('click', deleteEvent);
    }

    // Initial fetch of events
    fetchEvents();
});