// My proxy-key from Week 7. The address is NOT a secret. The key lives on Render.
const proxyUrl = "https://proxy-key-scmu.onrender.com/chat";

// CHALLENGE E: the paintings in the order. let, because Clear puts a new empty array in it.
let order = [];

// CHALLENGE F: every bubble, as { who, text } objects. let, because loading and Clear chat replace it.
let chat = [];

// The rules the AI reads before every question. My business facts are at the bottom.
const systemPrompt = `
You are the friendly studio helper on the website of Bluebonnet Art Studio, a painting studio in Baton Rouge, Louisiana.
Only answer questions about Bluebonnet's paintings, classes, prices, hours and location, using ONLY the facts below.
If a question is about anything else (like coding help, trivia or math), politely say no and point them back to the studio: "Sorry, I can only help with Bluebonnet Art Studio questions. Ask me about our paintings, classes, hours or location!"
Never make up paintings, classes, prices, discounts or times. If you don't know, say so.
Answer in 1 to 3 short sentences.

Original paintings (oil on canvas, painted by hand and signed, one of each, never reprinted):
- Snowy Owl & the Falls, large (about 24x30 in), $100: a white owl watches a waterfall beside an old brick town
- Winter Cabin Ride, medium (about 16x20 in), $75: a motorcycle parked in the snow outside a log cabin
- Lambs in the Roses, small (about 8x10 in), $35: two curly lambs peek out from big red roses
- Old Fire Engine, small (about 8x10 in), $45: a vintage fire engine, a red hydrant and a little flag
Painting classes (every class is 2 hours, with up to 10 students, and every supply is included):
- Watercolor Basics, Tuesdays at 6:00 PM, $35 a class: for beginners, learn washes, blending and simple flowers
- Acrylic Landscapes, Thursdays at 6:00 PM, $45 a class: all levels, paint a Louisiana sunset on canvas and take it home
- Kids' Painting, Saturdays at 10:00 AM, $25 a class: ages 7 to 12, bright colors, big brushes and a new project every week
- Open Studio, Fridays from 1:00 to 5:00 PM, $15 a visit: bring your own project and use our easels and paint, an artist is there to help
Wear clothes that can get paint on them.
To buy a painting or sign up for a class, call the studio or stop by.
Studio hours:
- Tuesday to Friday: 12:00 PM to 8:00 PM
- Saturday: 9:00 AM to 4:00 PM
- Sunday and Monday: closed
Location: 2150 Government Street, Baton Rouge, LA 70806
Phone: (225) 555-0172
Pickup: free at the studio. Shipping in the U.S. can be set up after you buy.
`;

const questionBox = document.getElementById("question");
const askButton = document.getElementById("ask-btn");
const statusText = document.getElementById("status");
const messages = document.getElementById("messages");

// One chat bubble. "you" goes on the right, the bot on the left.
function addMessage(who, text) {
  const bubble = document.createElement("p");
  bubble.textContent = text;
  if (who === "you") {
    bubble.className = "ml-auto w-fit max-w-[80%] bg-teal-600 text-white rounded-lg px-3 py-2 text-sm";
  } else {
    bubble.className = "mr-auto w-fit max-w-[80%] bg-stone-200 dark:bg-stone-700 dark:text-stone-100 rounded-lg px-3 py-2 text-sm";
  }
  messages.appendChild(bubble);
}

// CHALLENGE F: addMessage only draws a bubble. saveMessage only saves it.
// localStorage can only hold text, so JSON.stringify turns the array into text first.
function saveMessage(who, text) {
  chat.push({ who: who, text: text });
  localStorage.setItem("chat", JSON.stringify(chat));
}

// Same steps as Ask the Truck: read the box, send it to the proxy, show the reply.
async function askUs() {
  const question = questionBox.value.trim();
  if (question === "") {
    statusText.textContent = "Type a question first.";
    return;
  }

  addMessage("you", question);
  saveMessage("you", question);
  questionBox.value = "";
  statusText.textContent = "Thinking... (the first question can take up to a minute)";

  try {
    const response = await fetch(proxyUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ system: systemPrompt, message: question })
    });
    const data = await response.json();
    console.log(data);

    if (!response.ok) {
      statusText.textContent = `Something went wrong: ${data.error}`;
      return;
    }

    statusText.textContent = "";
    addMessage("bot", data.reply);
    saveMessage("bot", data.reply);
  } catch (error) {
    statusText.textContent = "Our studio helper can't answer right now. Try again in a minute, or call (225) 555-0172.";
  }
}

askButton.addEventListener("click", askUs);

// ===== CHALLENGE A: paintings from data. JavaScript makes the cards. =====
// Each painting is an object. All of them go in one array.
// CHALLENGE B: each painting also has a category at the end: "animals" or "vehicles".
// CHALLENGES C and E: price is a plain number (100, not "$100"), so we can add prices up. The card adds the $.
const products = [
  { name: "Snowy Owl & the Falls", size: "Large · about 24×30 in", image: "images/snowy-owl.jpg", description: "A white owl watches a waterfall beside an old brick town.", price: 100, category: "animals" },
  { name: "Winter Cabin Ride", size: "Medium · about 16×20 in", image: "images/winter-cabin.jpg", description: "A motorcycle parked in the snow outside a log cabin.", price: 75, category: "vehicles" },
  { name: "Lambs in the Roses", size: "Small · about 8×10 in", image: "images/lambs-roses.jpg", description: "Two curly lambs peek out from big red roses.", price: 35, category: "animals" },
  { name: "Old Fire Engine", size: "Small · about 8×10 in", image: "images/fire-engine.jpg", description: "A vintage fire engine, a red hydrant and a little flag.", price: 45, category: "vehicles" }
];

const productGrid = document.getElementById("product-grid");

// For each painting: make a card, put a picture, 4 lines of text and an Add button in it, add it to the grid.
function showProducts(list) {
  productGrid.textContent = "";
  list.forEach(function (product) {
    const card = document.createElement("article");
    card.className = "bg-white dark:bg-stone-800 rounded-xl p-6 shadow-sm border border-stone-200 dark:border-stone-700";

    const picture = document.createElement("img");
    picture.src = product.image;
    picture.alt = `Painting: ${product.name}`;
    // w-full = as wide as the card. h-48 = same height for every picture. object-cover = crop to fill, no stretching.
    picture.className = "w-full h-48 object-cover rounded-lg mb-4";

    const size = document.createElement("p");
    size.textContent = product.size;
    size.className = "text-xs font-bold uppercase text-teal-700 dark:text-teal-300";

    const title = document.createElement("h3");
    title.textContent = product.name;
    title.className = "text-lg font-bold text-stone-900 dark:text-white mt-1";

    const info = document.createElement("p");
    info.textContent = product.description;
    info.className = "text-sm text-stone-600 dark:text-stone-300 mt-2";

    const price = document.createElement("p");
    price.textContent = `$${product.price}`;
    price.className = "text-lg font-extrabold text-stone-900 dark:text-white mt-4";

    // CHALLENGE E: an Add button on every card. It's made here, so it knows which product it belongs to.
    const addButton = document.createElement("button");
    addButton.textContent = "Add to order";
    addButton.className = "mt-3 bg-teal-600 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-teal-500";
    addButton.addEventListener("click", function () {
      order.push(product);
      showOrder();
    });

    // CHALLENGE C: a painting added with the form has no picture, so only add one if there is one.
    if (product.image) {
      card.appendChild(picture);
    }
    card.appendChild(size);
    card.appendChild(title);
    card.appendChild(info);
    card.appendChild(price);
    card.appendChild(addButton);
    productGrid.appendChild(card);
  });
}

showProducts(products);

// ===== CHALLENGE B: category filter. Each button shows only one kind of painting. =====
const allButton = document.getElementById("all-btn");
const animalsButton = document.getElementById("animals-btn");
const vehiclesButton = document.getElementById("vehicles-btn");

// All: show the whole array again.
allButton.addEventListener("click", function () {
  showProducts(products);
});

// filter makes a NEW array with only the paintings where the test is true. products does not change.
animalsButton.addEventListener("click", function () {
  const animals = products.filter(function (product) {
    return product.category === "animals";
  });
  showProducts(animals);
});

vehiclesButton.addEventListener("click", function () {
  const vehicles = products.filter(function (product) {
    return product.category === "vehicles";
  });
  showProducts(vehicles);
});

// ===== CHALLENGE C: add an item. The form makes a new painting card right away. =====
const itemForm = document.getElementById("item-form");
const itemName = document.getElementById("item-name");
const itemDescription = document.getElementById("item-description");
const itemPrice = document.getElementById("item-price");
const itemStatus = document.getElementById("item-status");
const itemSize = document.getElementById("item-size");

itemForm.addEventListener("submit", function (event) {
  // A form reloads the page when it is sent. This stops that, so the new card stays.
  event.preventDefault();

  if (itemName.value.trim() === "") {
    itemStatus.textContent = "Give it a name first.";
    return;
  }

  // One new object, with the same names as the others. Number() turns the text "50" into the number 50.
  // No category, so it only shows under All (challenge B).
  const newProduct = {
    name: itemName.value.trim(),
    size: itemSize.value.trim() || "Just added",
    description: itemDescription.value.trim(),
    price: Number(itemPrice.value)
  };
  products.push(newProduct);
  showProducts(products);

  itemName.value = "";
  itemDescription.value = "";
  itemPrice.value = "";
  itemStatus.textContent = "Added!";
});

// ===== CHALLENGE D: a second API. Live weather at the studio, from Open-Meteo (free, no key). =====
// latitude and longitude = Baton Rouge. Tested in Postman first: the temperature is at data.current.temperature_2m
const weatherUrl = "https://api.open-meteo.com/v1/forecast?latitude=30.45&longitude=-91.19&current=temperature_2m&temperature_unit=fahrenheit";
const weatherText = document.getElementById("weather");

async function loadWeather() {
  weatherText.textContent = "Loading weather...";
  try {
    // A GET request, so fetch only needs the address.
    const response = await fetch(weatherUrl);
    if (!response.ok) {
      weatherText.textContent = "The weather isn't available right now.";
      return;
    }
    const data = await response.json();
    console.log(data);
    weatherText.textContent = `Right now at the studio: ${data.current.temperature_2m}°F`;
  } catch (error) {
    weatherText.textContent = "The weather isn't available right now.";
  }
}

// Runs once, when the page opens.
loadWeather();

// ===== CHALLENGE E: order total. Add buttons, a list, and a total. =====
const orderList = document.getElementById("order-list");
const orderTotal = document.getElementById("order-total");
const orderClear = document.getElementById("order-clear");

// Draw the list again from the order array, then add up the prices.
function showOrder() {
  orderList.textContent = "";
  order.forEach(function (item) {
    const line = document.createElement("li");
    line.textContent = `${item.name}: $${item.price}`;
    orderList.appendChild(line);
  });

  // reduce starts at 0 and adds each price to the running total.
  const total = order.reduce(function (sum, item) {
    return sum + item.price;
  }, 0);
  orderTotal.textContent = `Total: $${total}`;
}

orderClear.addEventListener("click", function () {
  order = [];
  showOrder();
});

showOrder();

// ===== CHALLENGE F: remember the chat. Load the saved bubbles when the page opens. =====
// getItem gives null if nothing was saved yet.
const saved = localStorage.getItem("chat");
if (saved !== null) {
  // JSON.parse turns the text back into an array of objects.
  chat = JSON.parse(saved);
  chat.forEach(function (item) {
    addMessage(item.who, item.text);
  });
}

// Clear chat: empty the array, the saved copy, and the screen.
const clearChatButton = document.getElementById("clear-chat");
clearChatButton.addEventListener("click", function () {
  chat = [];
  localStorage.removeItem("chat");
  messages.textContent = "";
});

// ===== CHALLENGE G: theme switch. One button swaps light and dark. =====
// The cards and chat bubbles made in this file have dark: classes too.
const themeButton = document.getElementById("theme-btn");

themeButton.addEventListener("click", function () {
  // documentElement is the <html> tag. toggle adds "dark" if it's missing, and takes it off if it's there.
  document.documentElement.classList.toggle("dark");
});

// ===== CHALLENGE H: quick questions, and Enter sends. =====
// Each button puts its question in the box, then asks it.
const quickHours = document.getElementById("quick-hours");
const quickLocation = document.getElementById("quick-location");
const quickSmall = document.getElementById("quick-small");

quickHours.addEventListener("click", function () {
  questionBox.value = "What are your hours?";
  askUs();
});
quickLocation.addEventListener("click", function () {
  questionBox.value = "Where are you located?";
  askUs();
});
quickSmall.addEventListener("click", function () {
  questionBox.value = "Can you give me a list of small paintings offered?";
  askUs();
});

// NEW: keydown runs on every key press. event.key says which key it was.
questionBox.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    askUs();
  }
});
