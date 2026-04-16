document.addEventListener('DOMContentLoaded', () => {
    let cart = [];
    const cartIcon = document.getElementById('cart-icon');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartOverlay = document.getElementById('cart-overlay');
    const closeCart = document.getElementById('close-cart');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartTotal = document.getElementById('cart-total');
    const cartCount = document.querySelector('.cart-count');
    const openCheckoutBtn = document.getElementById('open-checkout-btn');
    const checkoutSection = document.getElementById('checkout-section');
    const checkoutForm = document.getElementById('checkout-form');

    // Mobile Menu Toggle
    const menuToggle = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu');

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            menuToggle.classList.toggle('fa-times');
            menuToggle.classList.toggle('fa-bars');
        });
    }

    // Scroll Reveal Animations
    const reveals = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.1 });

    reveals.forEach(reveal => revealObserver.observe(reveal));

    // Cart Management
    function updateCartUI() {
        cartItemsContainer.innerHTML = '';
        let total = 0;
        
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-msg">Your cart is empty.</p>';
            openCheckoutBtn.style.display = 'none';
        } else {
            cart.forEach((item, index) => {
                const itemEl = document.createElement('div');
                itemEl.className = 'cart-item';
                itemEl.innerHTML = `
                    <img src="${item.img}" alt="${item.name}">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p>$${item.price.toFixed(2)}</p>
                    </div>
                    <i class="fas fa-trash remove-item" data-index="${index}" style="margin-left: auto; cursor: pointer; color: #666;"></i>
                `;
                cartItemsContainer.appendChild(itemEl);
                total += item.price;
            });
            openCheckoutBtn.style.display = 'block';
        }

        cartTotal.textContent = total.toFixed(2);
        cartCount.textContent = cart.length;

        // Remove item logic
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = e.target.getAttribute('data-index');
                cart.splice(index, 1);
                updateCartUI();
            });
        });
    }

    // Add to cart buttons
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', (e) => {
            const card = e.target.closest('.product-card');
            const name = card.querySelector('h3').textContent;
            const price = parseFloat(card.querySelector('.price').textContent.replace('$', ''));
            const img = card.querySelector('img').src;

            cart.push({ name, price, img });
            updateCartUI();
            
            // Open drawer automatically
            cartDrawer.classList.add('active');
            cartOverlay.classList.add('active');
        });
    });

    // Toggle Drawer
    cartIcon.addEventListener('click', () => {
        cartDrawer.classList.add('active');
        cartOverlay.classList.add('active');
    });

    [closeCart, cartOverlay].forEach(el => {
        el.addEventListener('click', () => {
            cartDrawer.classList.remove('active');
            cartOverlay.classList.remove('active');
            checkoutSection.style.display = 'none';
            openCheckoutBtn.style.display = cart.length > 0 ? 'block' : 'none';
        });
    });

    // Checkout Handling
    openCheckoutBtn.addEventListener('click', () => {
        openCheckoutBtn.style.display = 'none';
        checkoutSection.style.display = 'block';
    });

    // Custom Modal Logic
    const modalOverlay = document.getElementById('modal-overlay');
    const modalTitle = document.getElementById('modal-title');
    const modalMessage = document.getElementById('modal-message');
    const closeModalBtn = document.getElementById('close-modal');

    function showCustomModal(title, message) {
        modalTitle.textContent = title;
        modalMessage.textContent = message;
        modalOverlay.classList.add('active');

        // Auto close after 5 seconds
        setTimeout(() => {
            modalOverlay.classList.remove('active');
        }, 5000);
    }

    closeModalBtn.addEventListener('click', () => {
        modalOverlay.classList.remove('active');
    });

    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('cust-name').value;
        const address = document.getElementById('cust-address').value;
        const phone = document.getElementById('cust-phone').value;

        // Format order details for email
        let orderDetails = cart.map(item => `- ${item.name} ($${item.price.toFixed(2)})`).join('\n');
        let totalVal = document.getElementById('cart-total').textContent;

        // UI Loading State
        const submitBtn = checkoutForm.querySelector('button');
        submitBtn.textContent = 'Sending Order...';
        submitBtn.disabled = true;

        // Send Email via FormSubmit.co (AJAX)
        fetch("https://formsubmit.co/ajax/safeersurahio321@gmail.com", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify({
                _subject: "SyrIronFuel - New Order",
                _formname: "SyrIronFuel",
                Customer_Name: name,
                Delivery_Address: address,
                Phone_Number: phone,
                Order_Details: orderDetails,
                Total_Price: totalVal,
                Payment_Method: "Cash on Delivery",
                _captcha: "false",
                _template: "table"
            })
        })
            .then(response => response.json())
            .then(data => {
                if (data.success === "true" || data.success === true) {
                    showCustomModal(`Thank you, ${name}!`, "Your order has been placed successfully. Safeer Surahio will contact you soon.");
                    
                    // Reset Everything
                    cart = [];
                    updateCartUI();
                    cartDrawer.classList.remove('active');
                    cartOverlay.classList.remove('active');
                    checkoutSection.style.display = 'none';
                    checkoutForm.reset();
                } else {
                    throw new Error("FormSubmit error");
                }
            })
            .catch((error) => {
                console.error('Email failed:', error);
                alert("Something went wrong. Please try again.");
            })
            .finally(() => {
                submitBtn.textContent = 'Place Order';
                submitBtn.disabled = false;
            });
    });

    // Contact Form Handling
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const submitBtn = contactForm.querySelector('button');
            const originalText = submitBtn.textContent;
            
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;

            const name = contactForm.querySelector('input[type="text"]').value;
            const data = {
                _subject: "SyrIronFuel - New Message",
                _formname: "SyrIronFuel",
                Name: name,
                Email: contactForm.querySelector('input[type="email"]').value,
                Message: contactForm.querySelector('textarea').value,
                _captcha: "false"
            };

            fetch("https://formsubmit.co/ajax/safeersurahio321@gmail.com", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify(data)
            })
                .then(response => response.json())
                .then(res => {
                    showCustomModal("Message Sent!", `Hello ${name}, we have received your message and will get back to you soon.`);
                    contactForm.reset();
                })
                .catch(err => {
                    alert("Error sending message. Please try again.");
                })
                .finally(() => {
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                });
        });
    }

    // AI Agent Logic
    const aiToggle = document.getElementById('ai-toggle');
    const aiChatWindow = document.getElementById('ai-chat-window');
    const closeAi = document.getElementById('close-ai');
    const aiMessages = document.getElementById('ai-messages');
    const aiInput = document.getElementById('ai-input');
    const sendAi = document.getElementById('send-ai');

    aiToggle.addEventListener('click', () => {
        aiChatWindow.classList.add('active');
        document.querySelector('.ai-notification').style.display = 'none';
    });

    closeAi.addEventListener('click', () => {
        aiChatWindow.classList.remove('active');
    });

    function addMessage(text, sender) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${sender}`;
        msgDiv.textContent = text;
        aiMessages.appendChild(msgDiv);
        aiMessages.scrollTop = aiMessages.scrollHeight;
    }

    function getAIResponse(userText) {
        const text = userText.toLowerCase();
        
        // Knowledge Base (Bilingual: English & Roman Urdu)
        if (text.includes('hello') || text.includes('hi') || text.includes('assalam') || text.includes('kia hal') || text.includes('kese ho')) {
            return "Assalam-o-Alaikum! Welcome to IronFuel. Main aapki fitness journey mein kaise madad kar sakta hoon?";
        } else if (text.includes('order') || text.includes('kese krun') || text.includes('kahreed') || text.includes('lena hai') || text.includes('buy')) {
            return "Order karna bohot aasaan hai! Bas product ke neeche 'Buy Now' button par click karein, phir cart mein ja kar apni details bharein aur 'Place Order' kar dein. Hum Cash on Delivery par kaam karte hain.";
        } else if (text.includes('protein') || text.includes('whey') || text.includes('acha protein')) {
            return "Hamara 'Elite Whey Protein' ($49.99) sabse behtreen hai muscle recovery ke liye. Ye hamara best seller hai aur high quality hai!";
        } else if (text.includes('mass') || text.includes('gainer') || text.includes('vazan') || text.includes('mota')) {
            return "Vazan (weight) barhane ke liye 'Titan Mass Gainer' ($59.99) best hai. Isse size jaldi barhta hai.";
        } else if (text.includes('price') || text.includes('cost') || text.includes('reit') || text.includes('paise') || text.includes('kitne ka')) {
            return "Hamare pas supplements $19.99 se shuru hote hain. Protein $49.99 ka hai aur Creatine $29.99 ka. Aapko kia chahiye?";
        } else if (text.includes('delivery') || text.includes('ship') || text.includes('kab milega') || text.includes('pohnche')) {
            return "Hum poore mulk mein fast delivery karte hain. InshaAllah 2-4 din mein order aapke ghar pahunch jayega.";
        } else if (text.includes('who') || text.includes('safeer') || text.includes('kisne banaya') || text.includes('developer')) {
            return "IronFuel Nutrition ka ye store Safeer Surahio ne develop kiya hai. Woh ek expert developer hain!";
        } else if (text.includes('contact') || text.includes('phone') || text.includes('number') || text.includes('rabta') || text.includes('email')) {
            return "Aap hamse contact form ke zariye rabta kar sakte hain ya directly safeersurahio321@gmail.com par email kar dein.";
        } else if (text.includes('creat') || text.includes('creatine') || text.includes('shakti') || text.includes('power')) {
            return "Creatine Mono strength aur power barhane ke liye best hai, sirf $29.99 mein.";
        } else if (text.includes('theek') || text.includes('shukriya') || text.includes('thanks') || text.includes('ok')) {
            return "Bohot shukriya! Agar mazeed kuch puchna ho toh zaroor batayein. IronFuel aapke sath hai!";
        } else {
            return "Ji, aap hamare products, prices, order karne ka tareeka ya delivery ke bare mein puch sakte hain. Main IronFuel AI aapki behtar madad karne ki koshish karunga.";
        }
    }

    function handleAISend() {
        const text = aiInput.value.trim();
        if (text === '') return;

        addMessage(text, 'user');
        aiInput.value = '';

        // Bot thinking delay
        setTimeout(() => {
            const response = getAIResponse(text);
            addMessage(response, 'bot');
        }, 800);
    }

    sendAi.addEventListener('click', handleAISend);
    aiInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleAISend();
    });

    // Smooth scroll
    document.querySelectorAll('nav a').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            menuToggle.classList.add('fa-bars');
            menuToggle.classList.remove('fa-times');
        });
    });
});
