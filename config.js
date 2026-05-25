// Configuration settings for Sam & Amanat proposal website
const CONFIG = {
    // Your emails where the proposal response will be sent.
    // FormSubmit will send a confirmation email on the first submission. 
    // You just need to click activate once.
    emails: [
        "sharmasamo053+amanat@gmail.com",
        "samsameersharmasam+amanat@gmail.com",
        
    ]
};

// Export configuration if using modules, or keep global for simple scripts
if (typeof module !== 'undefined') {
    module.exports = CONFIG;
}
