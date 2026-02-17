const imageLoader = document.getElementById('imageLoader');

const colourLevelInput = document.getElementById('colourLevel');

const colourValueSpan = document.getElementById('colourValue');

const posterizedCanvas = document.getElementById('posterizedCanvas');

const outlineCanvas = document.getElementById('outlineCanvas');

let originalImage = new Image();

//1. update the display when the slider moves

colourLevelInput.addEventListener('input', () => {
    colourValueSpan.textContent = colourLevelInput.value;
});

//2. Load the image from this file input

imageLoader.addEventListener('change', (e) => {
    const reader = new FileReader();
    reader.onload = (event) => {
        originalImage.onload = () => {
            //set initial canvas sizes (important for processing)

            posterizedCanvas.width = originalImage.width;
            posterizedCanvas.height = originalImage.height;
            outlineCanvas.width = originalImage.width;
            outlineCanvas.height = originalImage.height;

            //draw original image to the posterized canvas as a starting point

            const ctx = posterizedCanvas.getContext('2d');

            ctx.drawImage(originalImage, 0, 0)
            };
        
        originalImage.src = event.target.result;

        };  

    reader.readAsDataURL(e.target.files[0]);

});

//3. Main processing function 

function processImage() {
    if (!originalImage.src) {
        alert ("Opps! Please upload an image first.");
        return;
    }

    const levels = parseInt(colourLevelInput.value, 10);

    //--Step 1: Posterize the image...

    posterizedCanvas(posterizedCanvas,levels);

    //--Step 2: Create the outline from the posterized image... we use the posterized image's data for edge detection

    createOutline(posterizedCanvas,outlineCanvas);

};

//4. Posterization filter

function posterize(canvas, levels) {
    const ctx = canvas.getContext('2d');
    const imageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    //Calculate the step size for colour reduction

    const factor = 256 / levels;

    for (let i = 0; i < data.length; i +=4) {
        //RGB channels
        data[i] = quantizeColour(data[i], factor);
        data[i + 1] = quantizeColour(data[i + 1], factor);
        data[i +2] = quantizeColour(data[i + 2], factor);

        //data[i + 3] is Alpha. Keep as is.
    }

    //Put the processed data back onto the canvas.

    ctx.putImagaData(imageData, 0, 0);
}

// Helper function for posterization 

function quantizeColour(colour, factor) {
    //Round down the value to one of the 'levels' available.

    return Math.floor(Math.floor(colour / factor) * factor);
}

//5. Outline/edge Detection Filter (using a simple convolution kernel, like Sobel approximation)

function createOutline(sourceCanvas, targetCanvas) {
    const srcCtx = sourceCanvas.getContext('2d');
    const srcData = srcCtx.getImageData(0, 0, sourceCanvas.width, sourceCanvas.height);

    //create a new image data object for the output(important!)

    const targetImageData = targetCtx.createImageData(sourceCanvas.width, sourceCanvas.height);
    const targetData = targetImageData = targetImageData.data;

    const w = sourceCanvas.width;
    const h = sourceCanvas.height;

    //A simple edge detection kernel (approximation). Could use a more complex kernel for better results (eg. Sobel)

    const kernel = [
        -1, -1, -1,
        -1, 8, -1,
        -1, -1, -1
    ];
    const kernelSize = 3;
    const halfSize = Math.floor(kernelSize / 2);

    for (let y = halfSize; y < h - halfSize; y++) {
        for (let x = halfSize; x < w - halfSize; x++) {
            let r = 0, g = 0, b = 0;
            //Apply the convolution
            for (let ky = 0; ky < kernelSize; ky++) {
                for (let kx = 0; kx < kernelSize; kx++){
                    const weight = kernel[ky * kernelSize + kx];
                    const pixelX = x + kx - halfSize;
                    const pixelY = y + ky - halfSize;
                    const srcIndex = (pixelY * w + pixelX) * 4;

                    r += srcData.data[srcIndex] * weight;
                    g += srcData.data[srcIndex + 1] * weight;
                    b += srcData.data[srcIndex + 2] * weight;
                }
            }
            const targetIndex = (y * w + x) * 4;

            //Determine the magnitude of the change (outline strength)
            // Use luminousity for s grayscale outline

            const magnitude = Math.min(255, Math.abs(r) + Math.abs(g) + Math.abs(b));

            //Set the new pixel colour(Black and White outline)

            if (magnitude > 100) {
                //Threshold for outline visibility
                targetData[targetIndex] = 0; //R (Black)
                targetData[targetIndex + 1] = 0; //G (Black)
                targetData[targetIndex + 2] = 0; //B (Black)
                targetData[targetIndex + 3] = 255; //A (Opaque)
            } else {
                targetData[targetIndex] = 255; //R (White)
                targetData[targetIndex + 1] = 255; //G (White) 
                targetData[targetIndex + 2] = 255; //B (White)
                targetData[targetIndex + 3] = 255; //A (Opaque)
            }
        }
    }

    targetCtx.putImagaData(targetImageData, 0, 0);
}
/** 
let isAuthenticated = false;

let basket = [];
const productSection = document.getElementById('products-section');

const loginSection = document.getElementById('login-section');

const basketSection = document.getElementById('basket-section');

const paymentSection = document.getElementById('payment-section');

const checkoutContainer = document.getElementById('checkout-container');
*/


// --- 1. Sign-In Logic(Simulated) ---
/** simulates a login attempt. in a real app, this would send credentials to a back-end server */

function handleLogin() {
    const usernameInput = document.getElementById('username').value;

    const passwordInput = document.getElementById('password').value;

    const loginMessage = document.getElementById('login-message');

    //Hardcoded credentials for demo

    if (usernameInput === 'user' && passwordInput === 'pass') {
        isAuthenticated = true;

        loginMessage.textContent = '';

        //update UI for successful login

        document.getElementById('logged-in-user').textContent = usernameInput;

        loginSection.classList.add('hidden');

        productSection.classList.remove('hidden');

        basketSection.classList.remove('hidden');
    } else {
        isAuthenticated = false;

        loginMessage.textContent = 'Invalid username or password.';
    }
}

//--- 2. Product and Basket logic ---

/**
 * Adds a selected product to the basket array.
 * @param {number} price - The product price.
 * @param {string} name - the product name.
 */

function addToBasket(name, price) {
    if (!isAuthenticated) {
        alert('You must sign in to add products to the basket!');

        return;
    }

    //Check if the product is already in the basket and increment quantity

    const existingItem = basket.find(item => item.name === name);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        basket.push({name, price, quantity: 1});
    }

    updateBasketUI(); document.getElementById('status-message').textContent = `Added ${name} to your basket.`

    //Hide payment if an item is added in case user was on payment page.

    paymentSection.classList.add('hidden');
}

/**
 * Recalculates the total and updates the basket list display.
 */

function updateBasketUI() {
    const basketList = document.getElementById('basket-list');

    let total = 0;

    basketList.innerHTML = '';

    //Clear existing list.

    if (basket.length === 0) {
        basketList.innerHTML = '<li>Your basket is empty.</li>';

        checkoutContainer.classList.add('hidden');
    } else {
        basket.forEach(item =>{
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            const li = document.createElement('li');
            li.textContent = `${item.name} (x${item.quantity}) - $${itemTotal.toFixed(2)}`;

            basketList.appendChild(li);
        });

        checkoutContainer.classList.remove('hidden');
    }

    document.getElementById('total-amount').textContent = total.toFixed(2);
}

// --- 3. Payment Logic (Simulated) ---
/**
 * Shows the payment section and summarizes the order.
 */

function showPayment() {
    const total = parseFloat(document.getElementById('total-amount').textContent);

    if (basket.length === 0 || total === 0) {
        alert('Your basket is empty!');
        return;
    }

    //Update payment summary

    document.getElementById('payment-amount').textContent = total.toFixed(2);

    const summaryList = document.getElementById('payment-summary-list');

    summaryList.innerHTML = '';
    basket.forEach(item => {
        const itemTotal = item.price * item.quantity;
        const li = document.createElement('li');
        li.textContent = `${item.name} x${item.quantity} ($${itemTotal.toFixed(2)})`;
        summaryList.appendChild(li);
    });

    //Show payment section 

    paymentSection.classList.remove('hidden');

    document.getElementById('status-message').textContent = '';
}

/**
 * Simulates processing the payment.
 * In a real app, this would involve a secure payment gateway intergration.
 */

function processPayment() {
    const finalTotal = document.getElementById('payment-amount').textContent;

    //in a real application, this is where you'd securely send the basket data and payment token to the back-end.

    document.getElementById('status-message').style.color = 'green';

    document.getElementById('status-message').innerHTML = `**SUCCESS!**
    <br>
    Payment of $${finalTotal} Confirmed. <br>
    Your order is complete.`;

    //Clear the basket and reset UI

    basket = [];
    updateBasketUI(); paymentSection.classList.add('hidden');
    checkoutContainer.classList.add('hidden');

    //scroll to the status message

    document.getElementById('status-message').scrollIntoView({behavior: 'smooth'});
}

/**
 * This redirects the products page,replacing its content with the sign-in Html
 * NOTE: later use; window.location.href = 'sign_in.html'
 */

function redirectToSignIn() {
    //sign in html code in hidden textarea in products.html
    const signInCode = document.getElementById('signInHTML').value;

    //Overwrite the entire document content
    document.open(); 
    document.write(signInCode);
    document.close();
    window.scrollTo(0,0);
}