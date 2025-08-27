// Global variables
let events = JSON.parse(localStorage.getItem('events')) || [];
let currentDate = new Date();
let currentEditingEvent = null;

// DOM elements
const sidebar = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebarToggle');
const menuToggle = document.getElementById('menuToggle');
const logoutBtn = document.getElementById('logoutBtn');
const navItems = document.querySelectorAll('.nav-item');
const sections = document.querySelectorAll('.section');
const pageTitle = document.getElementById('pageTitle');
const pageSubtitle = document.getElementById('pageSubtitle');

// Modal elements
const eventModal = document.getElementById('eventModal');
const modalTitle = document.getElementById('modalTitle');
const eventForm = document.getElementById('eventForm');
const closeModal = document.getElementById('closeModal');
const cancelEvent = document.getElementById('cancelEvent');

// Form elements
const eventTitle = document.getElementById('eventTitle');
const eventCategory = document.getElementById('eventCategory');
const eventDescription = document.getElementById('eventDescription');
const eventDate = document.getElementById('eventDate');
const eventTime = document.getElementById('eventTime');
const eventLocation = document.getElementById('eventLocation');

// Button elements
const createEventBtn = document.getElementById('createEventBtn');
const addEventBtn = document.getElementById('addEventBtn');
const createFirstEvent = document.getElementById('createFirstEvent');

// Check authentication
function checkAuth() {
    const userSession = JSON.parse(localStorage.getItem('userSession') || '{}');
    if (!userSession.isLoggedIn) {
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

// Initialize dashboard
function initDashboard() {
    if (!checkAuth()) return;
    
    updateStatistics();
    updateRecentEvents();
    renderEventsGrid();
    renderCalendar();
    updateProfileStats();
    
    // Set current date as minimum for event date input
    const today = new Date().toISOString().split('T')[0];
    eventDate.min = today;
}

// Navigation
function showSection(sectionId) {
    // Hide all sections
    sections.forEach(section => section.classList.remove('active'));
    
    // Show selected section
    const targetSection = document.getElementById(sectionId + 'Section');
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Update navigation
    navItems.forEach(item => item.classList.remove('active'));
    const activeNavItem = document.querySelector(`[data-section="${sectionId}"]`);
    if (activeNavItem) {
        activeNavItem.classList.add('active');
    }
    
    // Update page title
    const titles = {
        dashboard: 'Dashboard',
        events: 'Events',
        calendar: 'Calendar',
        profile: 'Profile'
    };
    
    const subtitles = {
        dashboard: 'Welcome back, Anitha Mary A',
        events: 'Manage all your events',
        calendar: 'View events in calendar format',
        profile: 'Manage your account settings'
    };
    
    pageTitle.textContent = titles[sectionId] || 'Dashboard';
    pageSubtitle.textContent = subtitles[sectionId] || 'Welcome back, Anitha Mary A';
}

// Sidebar toggle
function toggleSidebar() {
    sidebar.classList.toggle('active');
}

// Statistics
function updateStatistics() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const totalEvents = events.length;
    const upcomingEvents = events.filter(event => new Date(event.date + 'T' + event.time) >= now).length;
    const completedEvents = events.filter(event => new Date(event.date + 'T' + event.time) < now).length;
    
    document.getElementById('totalEvents').textContent = totalEvents;
    document.getElementById('upcomingEvents').textContent = upcomingEvents;
    document.getElementById('completedEvents').textContent = completedEvents;
}

// Recent events
function updateRecentEvents() {
    const recentEventsContainer = document.getElementById('recentEvents');
    const recentEvents = events
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);
    
    if (recentEvents.length === 0) {
        recentEventsContainer.innerHTML = '<p class="empty-state">No events yet. Create your first event!</p>';
        return;
    }
    
    recentEventsContainer.innerHTML = recentEvents.map(event => `
        <div class="recent-event-item" style="display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid #f3f4f6;">
            <div style="width: 8px; height: 8px; background: #3b82f6; border-radius: 50%;"></div>
            <div style="flex: 1;">
                <h4 style="font-size: 14px; font-weight: 600; color: #1f2937; margin-bottom: 2px;">${event.title}</h4>
                <p style="font-size: 12px; color: #6b7280;">${formatDate(event.date)} at ${formatTime(event.time)}</p>
            </div>
            <span style="font-size: 11px; background: #eff6ff; color: #3b82f6; padding: 2px 6px; border-radius: 4px;">${event.category}</span>
        </div>
    `).join('');
}

// Events grid
function renderEventsGrid() {
    const eventsGrid = document.getElementById('eventsGrid');
    const searchTerm = document.getElementById('searchEvents')?.value.toLowerCase() || '';
    const filterValue = document.getElementById('filterEvents')?.value || 'all';
    
    let filteredEvents = events.filter(event => {
        const matchesSearch = event.title.toLowerCase().includes(searchTerm) ||
                             event.description.toLowerCase().includes(searchTerm) ||
                             event.location.toLowerCase().includes(searchTerm);
        
        if (!matchesSearch) return false;
        
        const eventDateTime = new Date(event.date + 'T' + event.time);
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const eventDate = new Date(eventDateTime.getFullYear(), eventDateTime.getMonth(), eventDateTime.getDate());
        
        switch (filterValue) {
            case 'upcoming':
                return eventDateTime >= now;
            case 'past':
                return eventDateTime < now;
            case 'today':
                return eventDate.getTime() === today.getTime();
            default:
                return true;
        }
    });
    
    if (filteredEvents.length === 0) {
        eventsGrid.innerHTML = `
            <div class="empty-state">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" stroke="currentColor" stroke-width="1"/>
                    <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" stroke-width="1"/>
                    <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" stroke-width="1"/>
                    <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" stroke-width="1"/>
                </svg>
                <h3>No events found</h3>
                <p>${searchTerm ? 'Try adjusting your search terms' : 'Start by creating your first event'}</p>
                <button class="btn primary" onclick="showModal()">Create Event</button>
            </div>
        `;
        return;
    }
    
    eventsGrid.innerHTML = filteredEvents.map(event => {
        const eventDateTime = new Date(event.date + 'T' + event.time);
        const isPast = eventDateTime < new Date();
        
        return `
            <div class="event-card">
                <div class="event-header">
                    <span class="event-date ${isPast ? 'past-event' : ''}" style="${isPast ? 'background: #fee2e2; color: #dc2626;' : ''}">${formatDate(event.date)}</span>
                    <h3 class="event-title">${event.title}</h3>
                    <p class="event-description">${event.description || 'No description provided'}</p>
                </div>
                <div class="event-footer">
                    <div class="event-location">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="currentColor" stroke-width="1.5"/>
                            <circle cx="12" cy="10" r="3" stroke="currentColor" stroke-width="1.5"/>
                        </svg>
                        <span>${event.location || 'No location'}</span>
                    </div>
                    <div class="event-actions">
                        <button onclick="editEvent('${event.id}')" title="Edit event">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" stroke="currentColor" stroke-width="2"/>
                                <path d="m18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" stroke-width="2"/>
                            </svg>
                        </button>
                        <button onclick="deleteEvent('${event.id}')" title="Delete event">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <polyline points="3,6 5,6 21,6" stroke="currentColor" stroke-width="2"/>
                                <path d="m19,6v14a2,2 0 0,1 -2,2H7a2,2 0 0,1 -2,-2V6m3,0V4a2,2 0 0,1 2,-2h4a2,2 0 0,1 2,2v2" stroke="currentColor" stroke-width="2"/>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Calendar rendering
function renderCalendar() {
    const calendarContainer = document.getElementById('calendar');
    const currentMonthElement = document.getElementById('currentMonth');
    
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    // Update month display
    currentMonthElement.textContent = new Date(year, month).toLocaleDateString('en-US', { 
        month: 'long', 
        year: 'numeric' 
    });
    
    // Get first day of month and number of days
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    // Generate calendar
    let calendarHTML = `
        <div class="calendar-header">
            ${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => 
                `<div class="calendar-header-cell">${day}</div>`
            ).join('')}
        </div>
    `;
    
    const today = new Date();
    let currentCellDate = new Date(startDate);
    
    for (let week = 0; week < 6; week++) {
        for (let day = 0; day < 7; day++) {
            const cellDate = new Date(currentCellDate);
            const isCurrentMonth = cellDate.getMonth() === month;
            const isToday = cellDate.toDateString() === today.toDateString();
            
            // Get events for this date
            const dayEvents = events.filter(event => {
                const eventDate = new Date(event.date);
                return eventDate.toDateString() === cellDate.toDateString();
            });
            
            let cellClass = 'calendar-cell';
            if (!isCurrentMonth) cellClass += ' other-month';
            if (isToday) cellClass += ' today';
            
            calendarHTML += `
                <div class="${cellClass}">
                    <div class="calendar-date">${cellDate.getDate()}</div>
                    <div class="calendar-events">
                        ${dayEvents.slice(0, 2).map(event => 
                            `<div class="calendar-event" title="${event.title}">${event.title}</div>`
                        ).join('')}
                        ${dayEvents.length > 2 ? `<div class="calendar-event">+${dayEvents.length - 2} more</div>` : ''}
                    </div>
                </div>
            `;
            
            currentCellDate.setDate(currentCellDate.getDate() + 1);
        }
    }
    
    calendarContainer.innerHTML = calendarHTML;
}

// Modal functions
function showModal(eventId = null) {
    currentEditingEvent = eventId;
    
    if (eventId) {
        const event = events.find(e => e.id === eventId);
        if (event) {
            modalTitle.textContent = 'Edit Event';
            eventTitle.value = event.title;
            eventCategory.value = event.category;
            eventDescription.value = event.description;
            eventDate.value = event.date;
            eventTime.value = event.time;
            eventLocation.value = event.location;
        }
    } else {
        modalTitle.textContent = 'Add New Event';
        eventForm.reset();
    }
    
    eventModal.classList.add('active');
}

function hideModal() {
    eventModal.classList.remove('active');
    eventForm.reset();
    currentEditingEvent = null;
}

// Event management
function saveEvent(eventData) {
    if (currentEditingEvent) {
        // Update existing event
        const eventIndex = events.findIndex(e => e.id === currentEditingEvent);
        if (eventIndex !== -1) {
            events[eventIndex] = { ...events[eventIndex], ...eventData };
        }
    } else {
        // Create new event
        const newEvent = {
            id: generateId(),
            ...eventData,
            createdAt: new Date().toISOString()
        };
        events.push(newEvent);
    }
    
    localStorage.setItem('events', JSON.stringify(events));
    updateDashboard();
}

function editEvent(eventId) {
    showModal(eventId);
}

function deleteEvent(eventId) {
    if (confirm('Are you sure you want to delete this event?')) {
        events = events.filter(e => e.id !== eventId);
        localStorage.setItem('events', JSON.stringify(events));
        updateDashboard();
    }
}

// Utility functions
function generateId() {
    return 'event_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
}

function formatTime(timeString) {
    return new Date('1970-01-01T' + timeString).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
    });
}

function updateDashboard() {
    updateStatistics();
    updateRecentEvents();
    renderEventsGrid();
    renderCalendar();
    updateProfileStats();
}

function updateProfileStats() {
    const now = new Date();
    const upcomingEvents = events.filter(event => new Date(event.date + 'T' + event.time) >= now).length;
    
    document.getElementById('profileTotalEvents').textContent = events.length;
    document.getElementById('profileUpcomingEvents').textContent = upcomingEvents;
}

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    initDashboard();
    
    // Navigation
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            showSection(section);
        });
    });
    
    // Quick action buttons
    document.querySelectorAll('[data-section]').forEach(button => {
        button.addEventListener('click', function(e) {
            if (this.classList.contains('action-btn')) {
                e.preventDefault();
                const section = this.getAttribute('data-section');
                showSection(section);
            }
        });
    });
    
    // Sidebar toggle
    menuToggle?.addEventListener('click', toggleSidebar);
    sidebarToggle?.addEventListener('click', toggleSidebar);
    
    // Modal controls
    [createEventBtn, addEventBtn, createFirstEvent].forEach(btn => {
        btn?.addEventListener('click', () => showModal());
    });
    
    [closeModal, cancelEvent].forEach(btn => {
        btn?.addEventListener('click', hideModal);
    });
    
    // Modal backdrop click
    eventModal.addEventListener('click', function(e) {
        if (e.target === this) {
            hideModal();
        }
    });
    
    // Form submission
    eventForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const eventData = {
            title: formData.get('title'),
            category: formData.get('category'),
            description: formData.get('description'),
            date: formData.get('date'),
            time: formData.get('time'),
            location: formData.get('location')
        };
        
        saveEvent(eventData);
        hideModal();
    });
    
    // Search and filter
    const searchEvents = document.getElementById('searchEvents');
    const filterEvents = document.getElementById('filterEvents');
    
    searchEvents?.addEventListener('input', renderEventsGrid);
    filterEvents?.addEventListener('change', renderEventsGrid);
    
    // Calendar navigation
    document.getElementById('prevMonth')?.addEventListener('click', function() {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });
    
    document.getElementById('nextMonth')?.addEventListener('click', function() {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });
    
    // Logout
    logoutBtn.addEventListener('click', function() {
        if (confirm('Are you sure you want to logout?')) {
            localStorage.removeItem('userSession');
            window.location.href = 'index.html';
        }
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey || e.metaKey) {
            switch(e.key) {
                case 'n':
                    e.preventDefault();
                    showModal();
                    break;
                case 'k':
                    e.preventDefault();
                    searchEvents?.focus();
                    break;
            }
        }
        
        if (e.key === 'Escape') {
            hideModal();
        }
    });
});

// Close sidebar when clicking outside on mobile
document.addEventListener('click', function(e) {
    if (window.innerWidth <= 768 && 
        !sidebar.contains(e.target) && 
        !menuToggle.contains(e.target) && 
        sidebar.classList.contains('active')) {
        sidebar.classList.remove('active');
    }
});

// Handle window resize
window.addEventListener('resize', function() {
    if (window.innerWidth > 768) {
        sidebar.classList.remove('active');
    }
});