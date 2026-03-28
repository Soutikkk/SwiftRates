document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('converter-form');
    const amountInput = document.getElementById('amount');
    const fromCurrency = document.getElementById('from-currency');
    const toCurrency = document.getElementById('to-currency');
    const swapBtn = document.getElementById('swap-btn');
    const loader = document.getElementById('loader');
    const resultContent = document.getElementById('result-content');
    const errorMessage = document.getElementById('error-message');
    const rateInfo = document.getElementById('rate-info');
    const convertedAmount = document.getElementById('converted-amount');
    const themeToggle = document.getElementById('theme-toggle');
    const htmlTheme = document.documentElement;
    const themeIcon = themeToggle.querySelector('i');

    // Initialize Theme
    const currentTheme = localStorage.getItem('theme') || 'light';
    htmlTheme.setAttribute('data-theme', currentTheme);
    updateThemeIcon(currentTheme);

    // Toggle Theme
    themeToggle.addEventListener('click', () => {
        let theme = htmlTheme.getAttribute('data-theme');
        let newTheme = theme === 'light' ? 'dark' : 'light';
        htmlTheme.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);
    });

    function updateThemeIcon(theme) {
        if (theme === 'dark') {
            themeIcon.className = 'fas fa-sun';
        } else {
            themeIcon.className = 'fas fa-moon';
        }
    }

    // Currency Swap Logic
    swapBtn.addEventListener('click', () => {
        const temp = fromCurrency.value;
        fromCurrency.value = toCurrency.value;
        toCurrency.value = temp;
        
        // Add a small rotation animation class to trigger visual feedback
        swapBtn.style.transform = window.innerWidth <= 480 
            ? 'rotate(270deg) scale(1.1)' 
            : 'rotate(180deg) scale(1.1)';
        
        setTimeout(() => {
            swapBtn.style.transform = '';
        }, 300);

        // Auto-convert on swap if amount is already entered
        if(amountInput.value) {
            form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
        }
    });

    // Handle Form Submission with AJAX/fetch
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const amount = amountInput.value;
        const from = fromCurrency.value;
        const to = toCurrency.value;

        if (!amount || amount <= 0) {
            showError("Please enter a valid amount greater than 0.");
            return;
        }

        // Reset UI Context immediately
        hideError();
        resultContent.style.display = 'none';
        loader.style.display = 'block';

        try {
            const response = await fetch('/convert', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    amount: amount,
                    from_currency: from,
                    to_currency: to
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "An error occurred during conversion.");
            }

            // Success Display Updates
            loader.style.display = 'none';
            resultContent.style.display = 'block';
            
            // Format currency elegantly according to the chosen to_currency
            const formatter = new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: to
            });

            rateInfo.innerHTML = `1 ${from} = ${data.rate} ${to}`;
            convertedAmount.innerHTML = formatter.format(data.converted_amount);

        } catch (error) {
            loader.style.display = 'none';
            showError(error.message);
        }
    });

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';
    }

    function hideError() {
        errorMessage.style.display = 'none';
    }
});
