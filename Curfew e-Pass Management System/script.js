// Application data storage (in a real app, this would be server-side)
let applications = JSON.parse(localStorage.getItem('applications')) || [];
let adminCredentials = { username: 'admin', password: 'admin123' };

// Email configuration (in a real app, these would be environment variables)
const emailConfig = {
    service: 'gmail',
    user: 'your-email@gmail.com', // Replace with your Gmail address
    pass: 'your-app-password',    // Replace with your Gmail App Password
    from: 'your-email@gmail.com'  // Replace with your Gmail address
};

// Apply form functionality
document.getElementById('applyForm')?.addEventListener('submit', function(event) {
    event.preventDefault();
    
    // Get form elements
    const name = document.getElementById('name');
    const email = document.getElementById('email');
    const address = document.getElementById('address');
    const reason = document.getElementById('reason');
    const date = document.getElementById('date');
    const submitButton = document.getElementById('submitButton');
    const loadingSpinner = document.querySelector('.loading-spinner');
    const formError = document.getElementById('formError');
    const successMessage = document.getElementById('successMessage');
    const applicationId = document.getElementById('applicationId');
    
    // Reset error messages
    formError.style.display = 'none';
    document.querySelectorAll('.error-message').forEach(el => el.style.display = 'none');
    
    // Validate inputs
    let isValid = true;
    
    if (!name.value.trim()) {
        document.getElementById('nameError').textContent = 'Name is required';
        document.getElementById('nameError').style.display = 'block';
        isValid = false;
    }
    
    if (!email.value.trim()) {
        document.getElementById('emailError').textContent = 'Email is required';
        document.getElementById('emailError').style.display = 'block';
        isValid = false;
    } else if (!isValidEmail(email.value)) {
        document.getElementById('emailError').textContent = 'Please enter a valid email address';
        document.getElementById('emailError').style.display = 'block';
        isValid = false;
    }
    
    if (!address.value.trim()) {
        document.getElementById('addressError').textContent = 'Address is required';
        document.getElementById('addressError').style.display = 'block';
        isValid = false;
    }
    
    if (!reason.value) {
        document.getElementById('reasonError').textContent = 'Please select a reason';
        document.getElementById('reasonError').style.display = 'block';
        isValid = false;
    }
    
    if (!date.value) {
        document.getElementById('dateError').textContent = 'Date is required';
        document.getElementById('dateError').style.display = 'block';
        isValid = false;
    } else if (new Date(date.value) < new Date()) {
        document.getElementById('dateError').textContent = 'Date cannot be in the past';
        document.getElementById('dateError').style.display = 'block';
        isValid = false;
    }
    
    if (!isValid) return;
    
    // Show loading state
    submitButton.disabled = true;
    loadingSpinner.style.display = 'inline-block';
    
    // Simulate API call delay (remove in production)
    setTimeout(() => {
        const formData = {
            id: generateApplicationId(),
            name: name.value.trim(),
            email: email.value.trim(),
            address: address.value.trim(),
            reason: reason.value,
            date: date.value,
            status: 'Pending',
            timestamp: new Date().toISOString()
        };

        // Store application
        applications.push(formData);
        localStorage.setItem('applications', JSON.stringify(applications));
        
        // Show success message
        document.getElementById('applyForm').style.display = 'none';
        successMessage.style.display = 'block';
        applicationId.textContent = formData.id;
        
        // Send confirmation email
        sendEmail(
            formData.email,
            'e-Pass Application Submitted',
            `Your e-Pass application has been submitted successfully.\n\nApplication ID: ${formData.id}\nName: ${formData.name}\nReason: ${formData.reason}\nDate: ${formData.date}\n\nYou can check your application status using the above Application ID.`
        );
    }, 1000);
});

// Helper function to validate email
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Status checking functionality
document.getElementById('statusForm')?.addEventListener('submit', function(event) {
    event.preventDefault();
    
    // Get form elements
    const applicationId = document.getElementById('applicationId');
    const checkButton = document.getElementById('checkButton');
    const loadingSpinner = document.querySelector('.loading-spinner');
    const statusResult = document.getElementById('statusResult');
    const errorMessage = document.getElementById('errorMessage');
    const idError = document.getElementById('idError');
    
    // Reset messages
    errorMessage.style.display = 'none';
    idError.style.display = 'none';
    statusResult.style.display = 'none';
    
    // Validate input
    if (!applicationId.value.trim()) {
        idError.textContent = 'Application ID is required';
        idError.style.display = 'block';
        return;
    }
    
    // Show loading state
    checkButton.disabled = true;
    loadingSpinner.style.display = 'inline-block';
    
    // Simulate API call delay (remove in production)
    setTimeout(() => {
        const application = applications.find(app => app.id === applicationId.value.trim());
        
        if (application) {
            // Update status badge
            const statusBadge = document.getElementById('statusBadge');
            statusBadge.textContent = application.status;
            statusBadge.className = `status-badge badge badge-${getStatusBadgeClass(application.status)}`;
            
            // Update application details
            document.getElementById('applicantName').textContent = application.name;
            document.getElementById('applicantEmail').textContent = application.email;
            document.getElementById('travelReason').textContent = application.reason;
            document.getElementById('travelDate').textContent = new Date(application.date).toLocaleDateString();
            document.getElementById('applicantAddress').textContent = application.address;
            
            // Show result
            statusResult.style.display = 'block';
        } else {
            // Show error
            errorMessage.style.display = 'block';
            document.getElementById('errorText').textContent = 'No application found with the provided ID. Please check and try again.';
        }
        
        // Reset form state
        checkButton.disabled = false;
        loadingSpinner.style.display = 'none';
    }, 1000);
});

// Admin login functionality
document.getElementById('adminLoginForm')?.addEventListener('submit', function(event) {
    event.preventDefault();
    
    // Get form elements
    const username = document.getElementById('username');
    const password = document.getElementById('password');
    const loginButton = document.getElementById('loginButton');
    const loadingSpinner = document.querySelector('.loading-spinner');
    const loginError = document.getElementById('loginError');
    const usernameError = document.getElementById('usernameError');
    const passwordError = document.getElementById('passwordError');
    
    // Reset error messages
    loginError.style.display = 'none';
    usernameError.style.display = 'none';
    passwordError.style.display = 'none';
    
    // Validate inputs
    let isValid = true;
    
    if (!username.value.trim()) {
        usernameError.textContent = 'Username is required';
        usernameError.style.display = 'block';
        isValid = false;
    }
    
    if (!password.value.trim()) {
        passwordError.textContent = 'Password is required';
        passwordError.style.display = 'block';
        isValid = false;
    }
    
    if (!isValid) return;
    
    // Show loading state
    loginButton.disabled = true;
    loadingSpinner.style.display = 'inline-block';
    
    // Simulate API call delay (remove in production)
    setTimeout(() => {
        if (username.value === adminCredentials.username && password.value === adminCredentials.password) {
            // Store login state
            localStorage.setItem('adminLoggedIn', 'true');
            localStorage.setItem('adminUsername', username.value);
            
            // Redirect to dashboard
            window.location.href = 'admin-dashboard.html';
        } else {
            // Show error
            loginError.textContent = 'Invalid username or password';
            loginError.style.display = 'block';
            
            // Reset form state
            loginButton.disabled = false;
            loadingSpinner.style.display = 'none';
            password.value = '';
        }
    }, 1000);
});

// Check if already logged in
if (window.location.pathname.includes('admin-login.html')) {
    if (localStorage.getItem('adminLoggedIn') === 'true') {
        window.location.href = 'admin-dashboard.html';
    }
}

// Admin dashboard functionality
if (window.location.pathname.includes('admin-dashboard.html')) {
    // Check admin authentication
    if (!localStorage.getItem('adminLoggedIn')) {
        window.location.href = 'admin-login.html';
    }

    // Populate and manage applications table
    populateTable();
    
    // Add event listeners for approve/reject buttons
    document.getElementById('applicationTableBody')?.addEventListener('click', function(event) {
        if (event.target.classList.contains('btn-success')) {
            updateApplicationStatus(event.target.dataset.id, 'Approved');
        } else if (event.target.classList.contains('btn-danger')) {
            updateApplicationStatus(event.target.dataset.id, 'Rejected');
        }
    });
}

// Helper functions
function generateApplicationId() {
    return 'APP' + Math.random().toString(36).substr(2, 9).toUpperCase();
}

function getStatusBadgeClass(status) {
    switch(status) {
        case 'Approved': return 'success';
        case 'Rejected': return 'danger';
        default: return 'warning';
    }
}

function populateTable() {
    const tableBody = document.getElementById('applicationTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = '';
    applications.forEach(app => {
        const row = tableBody.insertRow();
        row.innerHTML = `
            <td>${app.id}</td>
            <td>${app.name}</td>
            <td>${app.reason}</td>
            <td>${new Date(app.date).toLocaleDateString()}</td>
            <td><span class="badge badge-${getStatusBadgeClass(app.status)}">${app.status}</span></td>
            <td>
                <button class="btn btn-sm btn-success" data-id="${app.id}" ${app.status !== 'Pending' ? 'disabled' : ''}>Approve</button>
                <button class="btn btn-sm btn-danger" data-id="${app.id}" ${app.status !== 'Pending' ? 'disabled' : ''}>Reject</button>
            </td>
        `;
    });
}

function updateApplicationStatus(id, status) {
    const appIndex = applications.findIndex(app => app.id === id);
    if (appIndex !== -1) {
        const application = applications[appIndex];
        application.status = status;
        localStorage.setItem('applications', JSON.stringify(applications));
        populateTable();

        // Send status update email
        const subject = `Your e-Pass Application has been ${status}`;
        const message = `Dear ${application.name},\n\nYour e-Pass application (ID: ${application.id}) has been ${status.toLowerCase()}.\n\nApplication Details:\nReason: ${application.reason}\nDate: ${application.date}\n\nThank you for using our e-Pass system.`;
        
        sendEmail(application.email, subject, message);
    }
}

// Email sending function
function sendEmail(to, subject, text) {
    // In a real application, you would use a proper email service
    // This is a placeholder for demonstration
    console.log('Email would be sent to:', to);
    console.log('Subject:', subject);
    console.log('Message:', text);
    
    // For actual implementation, you would use a service like:
    // - Nodemailer (Node.js)
    // - SendGrid
    // - AWS SES
    // - Gmail API
}

// Responsive navigation toggle
document.addEventListener('DOMContentLoaded', function() {
    const navbarToggler = document.querySelector('.navbar-toggler');
    const navbarCollapse = document.querySelector('.navbar-collapse');

    if (navbarToggler && navbarCollapse) {
        navbarToggler.addEventListener('click', function() {
            navbarCollapse.classList.toggle('show');
        });
    }
});
