let cart = [];
let currentSlide = 0;
let autoSlideInterval;

// 1. Live Products from Firebase
function listenToProducts() {
    db.collection("products").orderBy("timestamp", "desc").onSnapshot((snapshot) => {
        const products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        renderProducts(products);
    });
}

// Fonction pour afficher les produits (utilisée aussi pour le filtre)
function renderProducts(products) {
    document.getElementById('product-list').innerHTML = products.map(p => `
        <div class="product-card">
            <img src="${p.image}" onclick="openImage('${p.image}')" style="cursor:zoom-in;">
            <h4>${p.name}</h4>
            <p>${p.price} DT</p>
            <button class="btn-add" onclick="addToCart('${p.name}', '${p.price}')">Ajouter</button>
        </div>`).join('');
}

// 2. Slider Logic
function startAutoSlide() {
    if (autoSlideInterval) clearInterval(autoSlideInterval);
    autoSlideInterval = setInterval(() => moveSlide(1), 3000);
}

window.moveSlide = (n) => {
    const slides = document.querySelectorAll('.slide');
    if (slides.length === 0) return;
    currentSlide = (currentSlide + n + slides.length) % slides.length;
    document.getElementById('main-slider').style.transform = `translateX(-${currentSlide * 100}%)`;
    startAutoSlide();
}

// 3. Panier / Cart Logic
function addToCart(name, price) { 
    cart.push({ name, price }); 
    updateCart(); 
}

function updateCart() {
    document.getElementById('cart-count').innerText = cart.length;
    let total = 0;
    document.getElementById('cart-items').innerHTML = cart.map((item, index) => {
        total += parseFloat(item.price);
        return `<div style="display:flex; justify-content:space-between; padding:8px; border-bottom:1px solid #eee;">
                    <span>${item.name}</span>
                    <b>${item.price} DT</b>
                </div>`;
    }).join('');
    document.getElementById('total-price').innerText = total.toFixed(2);
}

// 4. Zoom Image Logic
function openImage(src) {
    const modal = document.getElementById('image-modal');
    const img = document.getElementById('img-full');
    modal.style.display = "flex";
    img.src = src;
}

function closeImage() {
    document.getElementById('image-modal').style.display = "none";
}

// 5. Recherche / Filter Logic
function filterProducts() {
    const text = document.getElementById('searchInput').value.toLowerCase();
    const cards = document.querySelectorAll('.product-card');
    
    cards.forEach(card => {
        const name = card.querySelector('h4').innerText.toLowerCase();
        if (name.includes(text)) {
            card.style.display = "block";
        } else {
            card.style.display = "none";
        }
    });
}

// 6. Order / Command Logic
async function confirmOrder() {
    const name = document.getElementById('user-name').value;
    const tel = document.getElementById('user-phone').value;
    const productNames = cart.map(item => item.name).join(", ");
    
    if(!name || !tel) return alert("Veuillez remplir tous les champs !");

    try {
        await db.collection("orders").add({
            client: name, 
            tel: tel, 
            items: productNames,
            total: document.getElementById('total-price').innerText,
            date: new Date().toISOString()
        });
        alert("Commande envoyée avec succès ! 🚀");
        cart = []; 
        updateCart(); 
        toggleCart(); 
        closeOrderModal();
    } catch (error) {
        alert("Erreur lors de l'envoi : " + error.message);
    }
}

// UI Controls
function toggleCart() { document.getElementById('cart-sidebar').classList.toggle('active'); }
function openOrderModal() { if(cart.length > 0) document.getElementById('order-modal').style.display='flex'; }
function closeOrderModal() { document.getElementById('order-modal').style.display='none'; }

// Init
listenToProducts();
startAutoSlide();