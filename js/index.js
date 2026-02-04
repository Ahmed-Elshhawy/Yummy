// inputs
let rowData = document.getElementById("rowData");
let searchContainer = document.getElementById("searchContainer");
let submitBtn;

let loadingScreen = document.querySelector(".loading-screen");
let innerLoadingScreen = document.querySelector(".inner-loading-screen");
let sideNavMenu = document.querySelector(".side-nav-menu");
let openCloseIcons = document.querySelectorAll(".open-close-icon");
let linksListItems = document.querySelectorAll(".links li");

function setTransition(el, property, duration) {
  el.style.transition = property + " " + duration + "ms";
}
// animateElement
function animateElement(el, properties, duration) {
  return new Promise(function (resolve) {
    var props = Object.keys(properties);
    var propStr = props
      .map(function (p) {
        return p.replace(/([A-Z])/g, "-$1").toLowerCase();
      })
      .join(", ");
    el.style.transition = propStr + " " + duration + "ms";
    void el.offsetWidth;
    props.forEach(function (p) {
      el.style[p] = properties[p];
    });
    setTimeout(function () {
      resolve();
    }, duration);
  });
}

// fadeIn fun
function fadeIn(el, duration) {
  return new Promise(function (resolve) {
    el.style.opacity = el.style.opacity || 0;
    el.style.display = el.style.display === "none" ? "" : el.style.display;
    setTransition(el, "opacity", duration);
    void el.offsetWidth;
    el.style.opacity = 1;
    setTimeout(function () {
      resolve();
    }, duration);
  });
}

// fadeOut fun
function fadeOut(el, duration) {
  return new Promise(function (resolve) {
    el.style.opacity = el.style.opacity || 1;
    setTransition(el, "opacity", duration);
    void el.offsetWidth;
    el.style.opacity = 0;
    setTimeout(function () {
      el.style.display = "none";
      resolve();
    }, duration);
  });
}

// safeFadeOut fun
function safeFadeOut(selectorOrEl, duration) {
  var el =
    typeof selectorOrEl === "string"
      ? document.querySelector(selectorOrEl)
      : selectorOrEl;
  if (!el) return Promise.resolve();
  return fadeOut(el, duration);
}
// safeFadeIn fun
function safeFadeIn(selectorOrEl, duration) {
  var el =
    typeof selectorOrEl === "string"
      ? document.querySelector(selectorOrEl)
      : selectorOrEl;
  if (!el) return Promise.resolve();
  if (el.style.display === "none" || getComputedStyle(el).display === "none") {
    el.style.display = "";
    el.style.opacity = 0;
  }
  return fadeIn(el, duration);
}

//Event ContentLoaded
window.addEventListener("DOMContentLoaded", function () {
  searchByName("").then(function () {
    safeFadeOut(loadingScreen, 500).then(function () {
      document.body.style.overflow = "visible";
    });
  });
});

// openSideNav fun
function openSideNav() {
  if (!sideNavMenu) return;

  sideNavMenu.style.left = "0px";

  openCloseIcons.forEach(function (icon) {
    icon.classList.remove("fa-align-justify");
    icon.classList.add("fa-x");
  });

  // Animate links
  for (let i = 0; i < Math.min(linksListItems.length, 5); i++) {
    (function (idx) {
      setTimeout(function () {
        linksListItems[idx].style.top = "0px";
        linksListItems[idx].style.transition = "top " + (idx + 5) * 100 + "ms";
      }, 0);
    })(i);
  }

  // Add click listener to highlight active link
  linksListItems.forEach(function (li) {
    li.addEventListener("click", function () {
      // Remove background and styles from all links
      linksListItems.forEach((item) => {
        item.style.backgroundColor = "";
        item.style.color = "";
        item.style.borderRadius = "";
        item.style.paddingLeft = "";
      });

      // Set clicked link styles
      li.style.backgroundColor = "#fff3b0";
      li.style.color = "black";
      li.style.borderRadius = "4px ";
      li.style.paddingLeft = "10px";
    });
  });
}

// closeSideNav fun
function closeSideNav() {
  if (!sideNavMenu) return;
  var navTab = sideNavMenu.querySelector(".nav-tab");
  var boxWidth = navTab ? navTab.offsetWidth : sideNavMenu.offsetWidth;
  sideNavMenu.style.left = -boxWidth + "px";
  openCloseIcons.forEach(function (icon) {
    icon.classList.add("fa-align-justify");
    icon.classList.remove("fa-x");
  });
  linksListItems.forEach(function (li) {
    li.style.top = "300px";
    li.style.transition = "top 500ms";
  });
}

closeSideNav();

// side-nav-menu fun
var sideNavOpenCloseEls = document.querySelectorAll(
  ".side-nav-menu i.open-close-icon",
);
sideNavOpenCloseEls.forEach(function (el) {
  el.addEventListener("click", function () {
    var left = getComputedStyle(sideNavMenu).left;
    if (left === "0px") closeSideNav();
    else openSideNav();
  });
});

// displayMeals fun
function displayMeals(arr) {
  var cartoona = "";
  for (var i = 0; i < arr.length; i++) {
    cartoona +=
      '<div class="col-md-3"><div onclick="getMealDetails(\'' +
      arr[i].idMeal +
      '\')" class="meal position-relative overflow-hidden rounded-2 cursor-pointer"><img class="w-100" src="' +
      arr[i].strMealThumb +
      '" alt="" srcset=""><div class="meal-layer position-absolute d-flex align-items-center text-black p-2"><h3>' +
      arr[i].strMeal +
      "</h3></div></div></div>";
  }

  rowData.innerHTML = cartoona;
}

// getCategories fun
async function getCategories() {
  rowData.innerHTML = "";
  if (innerLoadingScreen) await safeFadeIn(innerLoadingScreen, 300);
  searchContainer.innerHTML = "";
  let response = await fetch(
    `https://www.themealdb.com/api/json/v1/1/categories.php`,
  );
  response = await response.json();
  displayCategories(response.categories);
  if (innerLoadingScreen) await safeFadeOut(innerLoadingScreen, 300);
}

// displayCategories fun
function displayCategories(arr) {
  var cartoona = "";
  for (var i = 0; i < arr.length; i++) {
    cartoona +=
      '\n        <div class="col-md-3">\n                <div onclick="getCategoryMeals(\'' +
      arr[i].strCategory +
      '\')" class="meal position-relative overflow-hidden rounded-2 cursor-pointer">\n                    <img class="w-100" src="' +
      arr[i].strCategoryThumb +
      '" alt="" srcset="">\n                    <div class="meal-layer position-absolute text-center text-black p-2">\n                        <h3>' +
      arr[i].strCategory +
      "</h3>\n                        <p>" +
      arr[i].strCategoryDescription.split(" ").slice(0, 20).join(" ") +
      "</p>\n                    </div>\n                </div>\n        </div>\n        ";
  }
  rowData.innerHTML = cartoona;
}

// getArea fun
async function getArea() {
  rowData.innerHTML = "";
  if (innerLoadingScreen) await safeFadeIn(innerLoadingScreen, 300);
  searchContainer.innerHTML = "";
  let respone = await fetch(
    `https://www.themealdb.com/api/json/v1/1/list.php?a=list`,
  );
  respone = await respone.json();
  displayArea(respone.meals);
  if (innerLoadingScreen) await safeFadeOut(innerLoadingScreen, 300);
}

// displayArea fun
function displayArea(arr) {
  var cartoona = "";
  for (var i = 0; i < arr.length; i++) {
    cartoona +=
      '\n        <div class="col-md-3">\n                <div onclick="getAreaMeals(\'' +
      arr[i].strArea +
      '\')" class="rounded-2 text-center cursor-pointer">\n                        <i class="fa-solid fa-house-laptop fa-4x"></i>\n                        <h3>' +
      arr[i].strArea +
      "</h3>\n                </div>\n        </div>\n        ";
  }
  rowData.innerHTML = cartoona;
}

// getIngredients fun
async function getIngredients() {
  rowData.innerHTML = "";
  if (innerLoadingScreen) await safeFadeIn(innerLoadingScreen, 300);
  searchContainer.innerHTML = "";
  let respone = await fetch(
    `https://www.themealdb.com/api/json/v1/1/list.php?i=list`,
  );
  respone = await respone.json();
  displayIngredients(respone.meals.slice(0, 20));
  if (innerLoadingScreen) await safeFadeOut(innerLoadingScreen, 300);
}

// displayIngredients fun
function displayIngredients(arr) {
  var cartoona = "";
  for (var i = 0; i < arr.length; i++) {
    cartoona += `
      <div class="col-12 col-md-6 col-lg-3">
        <div onclick="getIngredientsMeals('${arr[i].strIngredient}')" 
             class="rounded-2 text-center cursor-pointer p-2 border border-light" 
             style="background-color: #fff8c4; color: black;">
          <i class="fa-solid fa-drumstick-bite fa-4x mb-2"></i>
          <h5>${arr[i].strIngredient}</h5>
          <p>${arr[i].strDescription ? arr[i].strDescription.split(" ").slice(0, 15).join(" ") + "..." : ""}</p>
        </div>
      </div>
    `;
  }
  rowData.innerHTML = cartoona;
}

// getCategoryMeals fun
async function getCategoryMeals(category) {
  rowData.innerHTML = "";
  if (innerLoadingScreen) await safeFadeIn(innerLoadingScreen, 300);
  let response = await fetch(
    `https://www.themealdb.com/api/json/v1/1/filter.php?c=${category}`,
  );
  response = await response.json();
  displayMeals(response.meals ? response.meals.slice(0, 20) : []);
  if (innerLoadingScreen) await safeFadeOut(innerLoadingScreen, 300);
}

// getAreaMeals fun
async function getAreaMeals(area) {
  rowData.innerHTML = "";
  if (innerLoadingScreen) await safeFadeIn(innerLoadingScreen, 300);
  let response = await fetch(
    `https://www.themealdb.com/api/json/v1/1/filter.php?a=${area}`,
  );
  response = await response.json();
  displayMeals(response.meals ? response.meals.slice(0, 20) : []);
  if (innerLoadingScreen) await safeFadeOut(innerLoadingScreen, 300);
}

// getIngredientsMeals fun
async function getIngredientsMeals(ingredients) {
  rowData.innerHTML = "";
  if (innerLoadingScreen) await safeFadeIn(innerLoadingScreen, 300);
  let response = await fetch(
    `https://www.themealdb.com/api/json/v1/1/filter.php?i=${ingredients}`,
  );
  response = await response.json();
  displayMeals(response.meals ? response.meals.slice(0, 20) : []);
  if (innerLoadingScreen) await safeFadeOut(innerLoadingScreen, 300);
}

// getMealDetails fun
async function getMealDetails(mealID) {
  closeSideNav();
  rowData.innerHTML = "";
  if (innerLoadingScreen) await safeFadeIn(innerLoadingScreen, 300);
  searchContainer.innerHTML = "";
  let respone = await fetch(
    `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealID}`,
  );
  respone = await respone.json();
  displayMealDetails(respone.meals[0]);
  if (innerLoadingScreen) await safeFadeOut(innerLoadingScreen, 300);
}

// displayMealDetails fun
function displayMealDetails(meal) {
  searchContainer.innerHTML = "";
  var ingredients = "";
  for (var i = 1; i <= 20; i++) {
    if (meal["strIngredient" + i]) {
      ingredients +=
        '<li class="alert alert-info m-2 p-1">' +
        meal["strMeasure" + i] +
        " " +
        meal["strIngredient" + i] +
        "</li>";
    }
  }
  var tags = meal.strTags ? meal.strTags.split(",") : [];
  var tagsStr = "";
  for (var t = 0; t < tags.length; t++) {
    tagsStr += '<li class="alert alert-danger m-2 p-1">' + tags[t] + "</li>";
  }
  var cartoona =
    '\n    <div class="col-md-4">\n                <img class="w-100 rounded-3" src="' +
    meal.strMealThumb +
    '"\n                    alt="">\n                    <h2>' +
    meal.strMeal +
    '</h2>\n            </div>\n            <div class="col-md-8">\n                <h2>Instructions</h2>\n                <p>' +
    meal.strInstructions +
    '</p>\n                <h3><span class="fw-bolder">Area : </span>' +
    meal.strArea +
    '</h3>\n                <h3><span class="fw-bolder">Category : </span>' +
    meal.strCategory +
    '</h3>\n                <h3>Recipes :</h3>\n                <ul class="list-unstyled d-flex g-3 flex-wrap">\n                    ' +
    ingredients +
    '\n                </ul>\n\n                <h3>Tags :</h3>\n                <ul class="list-unstyled d-flex g-3 flex-wrap">\n                    ' +
    tagsStr +
    '\n                </ul>\n\n                <a target="_blank" href="' +
    meal.strSource +
    '" class="btn btn-success">Source</a>\n                <a target="_blank" href="' +
    meal.strYoutube +
    '" class="btn btn-danger">Youtube</a>\n            </div>';
  rowData.innerHTML = cartoona;
}

// showSearchInputs fun
function showSearchInputs() {
  searchContainer.innerHTML =
    '\n    <div class="row py-4 ">\n        <div class="col-md-6 ">\n            <input onkeyup="searchByName(this.value)" class="form-control bg-transparent text-white" type="text" placeholder="Search By Name">\n        </div>\n        <div class="col-md-6">\n            <input onkeyup="searchByFLetter(this.value)" maxlength="1" class="form-control bg-transparent text-white" type="text" placeholder="Search By First Letter">\n        </div>\n    </div>';
  rowData.innerHTML = "";
}

// searchByName fun
async function searchByName(term) {
  closeSideNav();
  rowData.innerHTML = "";
  if (innerLoadingScreen) await safeFadeIn(innerLoadingScreen, 300);
  let response = await fetch(
    `https://www.themealdb.com/api/json/v1/1/search.php?s=${term}`,
  );
  response = await response.json();
  response.meals ? displayMeals(response.meals) : displayMeals([]);
  if (innerLoadingScreen) await safeFadeOut(innerLoadingScreen, 300);
}

// searchByFLetter fun
async function searchByFLetter(term) {
  closeSideNav();
  rowData.innerHTML = "";
  if (innerLoadingScreen) await safeFadeIn(innerLoadingScreen, 300);
  term == "" ? (term = "a") : "";
  let response = await fetch(
    `https://www.themealdb.com/api/json/v1/1/search.php?f=${term}`,
  );
  response = await response.json();
  response.meals ? displayMeals(response.meals) : displayMeals([]);
  if (innerLoadingScreen) await safeFadeOut(innerLoadingScreen, 300);
}

// show Contacts fun
function showContacts() {
  rowData.innerHTML =
    '<div class="contact min-vh-100 d-flex justify-content-center align-items-center">\n    <div class="container w-75 text-center">\n        <div class="row g-4">\n            <div class="col-md-6">\n                <input id="nameInput" onkeyup="inputsValidation()" type="text" class="form-control" placeholder="Enter Your Name">\n                <div id="nameAlert" class="alert alert-danger w-100 mt-2 d-none">\n                    Special characters and numbers not allowed\n                </div>\n            </div>\n            <div class="col-md-6">\n                <input id="emailInput" onkeyup="inputsValidation()" type="email" class="form-control " placeholder="Enter Your Email">\n                <div id="emailAlert" class="alert alert-danger w-100 mt-2 d-none">\n                    Email not valid *exemple@yyy.zzz\n                </div>\n            </div>\n            <div class="col-md-6">\n                <input id="phoneInput" onkeyup="inputsValidation()" type="text" class="form-control " placeholder="Enter Your Phone">\n                <div id="phoneAlert" class="alert alert-danger w-100 mt-2 d-none">\n                    Enter valid Phone Number\n                </div>\n            </div>\n            <div class="col-md-6">\n                <input id="ageInput" onkeyup="inputsValidation()" type="number" class="form-control " placeholder="Enter Your Age">\n                <div id="ageAlert" class="alert alert-danger w-100 mt-2 d-none">\n                    Enter valid age\n                </div>\n            </div>\n            <div class="col-md-6">\n                <input  id="passwordInput" onkeyup="inputsValidation()" type="password" class="form-control " placeholder="Enter Your Password">\n                <div id="passwordAlert" class="alert alert-danger w-100 mt-2 d-none">\n                    Enter valid password *Minimum eight characters, at least one letter and one number:*\n                </div>\n            </div>\n            <div class="col-md-6">\n                <input  id="repasswordInput" onkeyup="inputsValidation()" type="password" class="form-control " placeholder="Repassword">\n                <div id="repasswordAlert" class="alert alert-danger w-100 mt-2 d-none">\n                    Enter valid repassword \n                </div>\n            </div>\n        </div>\n        <button id="submitBtn" disabled class="btn btn-outline-danger px-2 mt-3">Submit</button>\n    </div>\n</div> ';
  submitBtn = document.getElementById("submitBtn");

  document.getElementById("nameInput").addEventListener("focus", function () {
    nameInputTouched = true;
  });
  document.getElementById("emailInput").addEventListener("focus", function () {
    emailInputTouched = true;
  });
  document.getElementById("phoneInput").addEventListener("focus", function () {
    phoneInputTouched = true;
  });
  document.getElementById("ageInput").addEventListener("focus", function () {
    ageInputTouched = true;
  });
  document
    .getElementById("passwordInput")
    .addEventListener("focus", function () {
      passwordInputTouched = true;
    });
  document
    .getElementById("repasswordInput")
    .addEventListener("focus", function () {
      repasswordInputTouched = true;
    });
}

var nameInputTouched = false;
var emailInputTouched = false;
var phoneInputTouched = false;
var ageInputTouched = false;
var passwordInputTouched = false;
var repasswordInputTouched = false;

// inputsValidation fun
function inputsValidation() {
  if (nameInputTouched) {
    if (nameValidation()) {
      document
        .getElementById("nameAlert")
        .classList.replace("d-block", "d-none");
    } else {
      document
        .getElementById("nameAlert")
        .classList.replace("d-none", "d-block");
    }
  }
  if (emailInputTouched) {
    if (emailValidation()) {
      document
        .getElementById("emailAlert")
        .classList.replace("d-block", "d-none");
    } else {
      document
        .getElementById("emailAlert")
        .classList.replace("d-none", "d-block");
    }
  }
  if (phoneInputTouched) {
    if (phoneValidation()) {
      document
        .getElementById("phoneAlert")
        .classList.replace("d-block", "d-none");
    } else {
      document
        .getElementById("phoneAlert")
        .classList.replace("d-none", "d-block");
    }
  }
  if (ageInputTouched) {
    if (ageValidation()) {
      document
        .getElementById("ageAlert")
        .classList.replace("d-block", "d-none");
    } else {
      document
        .getElementById("ageAlert")
        .classList.replace("d-none", "d-block");
    }
  }
  if (passwordInputTouched) {
    if (passwordValidation()) {
      document
        .getElementById("passwordAlert")
        .classList.replace("d-block", "d-none");
    } else {
      document
        .getElementById("passwordAlert")
        .classList.replace("d-none", "d-block");
    }
  }
  if (repasswordInputTouched) {
    if (repasswordValidation()) {
      document
        .getElementById("repasswordAlert")
        .classList.replace("d-block", "d-none");
    } else {
      document
        .getElementById("repasswordAlert")
        .classList.replace("d-none", "d-block");
    }
  }
  if (
    nameValidation() &&
    emailValidation() &&
    phoneValidation() &&
    ageValidation() &&
    passwordValidation() &&
    repasswordValidation()
  ) {
    submitBtn.removeAttribute("disabled");
  } else {
    submitBtn.setAttribute("disabled", true);
  }
}

// nameValidation fun
function nameValidation() {
  return /^[a-zA-Z ]+$/.test(document.getElementById("nameInput").value);
}

// emailValidation fun
function emailValidation() {
  return /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/.test(
    document.getElementById("emailInput").value,
  );
}

// phoneValidation fun
function phoneValidation() {
  return /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/.test(
    document.getElementById("phoneInput").value,
  );
}

// ageValidation fun
function ageValidation() {
  return /^(0?[1-9]|[1-9][0-9]|[1][1-9][1-9]|200)$/.test(
    document.getElementById("ageInput").value,
  );
}

// passwordValidation fun
function passwordValidation() {
  return /^(?=.*\d)(?=.*[a-z])[0-9a-zA-Z]{8,}$/.test(
    document.getElementById("passwordInput").value,
  );
}

// repasswordValidation fun
function repasswordValidation() {
  return (
    document.getElementById("repasswordInput").value ==
    document.getElementById("passwordInput").value
  );
}
