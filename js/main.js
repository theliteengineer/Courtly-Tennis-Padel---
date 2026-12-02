
// main.js

// Mobile navigation
var menuBtn = document.getElementById("menu-btn");
var navLinks = document.getElementById("nav-links");

if (menuBtn && navLinks) {
  menuBtn.addEventListener("click", function () {
    navLinks.classList.toggle("open");
  });
}


// Home page slider
var slides = document.querySelectorAll(".slide");
var dots = document.querySelectorAll(".dot");
var currentSlide = 0;
var sliderTimer;

function showSlide(index) {
  if (slides.length === 0) return;

  if (index >= slides.length) {
    index = 0;
  }

  if (index < 0) {
    index = slides.length - 1;
  }

  slides.forEach(function (slide) {
    slide.classList.remove("active");
  });

  dots.forEach(function (dot) {
    dot.classList.remove("active");
  });

  slides[index].classList.add("active");

  if (dots[index]) {
    dots[index].classList.add("active");
  }

  currentSlide = index;
}

function startSlider() {
  sliderTimer = setInterval(function () {
    showSlide(currentSlide + 1);
  }, 6000);
}

if (slides.length > 0) {
  var nextBtn = document.getElementById("next");
  var prevBtn = document.getElementById("prev");

  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      showSlide(currentSlide + 1);
      clearInterval(sliderTimer);
      startSlider();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      showSlide(currentSlide - 1);
      clearInterval(sliderTimer);
      startSlider();
    });
  }

  dots.forEach(function (dot) {
    dot.addEventListener("click", function () {
      var slideNumber = Number(this.getAttribute("data-slide"));
      showSlide(slideNumber);
      clearInterval(sliderTimer);
      startSlider();
    });
  });

  showSlide(0);
  startSlider();
}


// Show and hide password
var showButtons = document.querySelectorAll(".show-btn");

showButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    var input = document.getElementById(this.getAttribute("data-for"));

    if (!input) return;

    if (input.type === "password") {
      input.type = "text";
      this.textContent = "Hide";
    } else {
      input.type = "password";
      this.textContent = "Show";
    }
  });
});


// Password hashing
async function hashPassword(password) {
  var data = new TextEncoder().encode(password);
  var result = await crypto.subtle.digest("SHA-256", data);
  var bytes = Array.from(new Uint8Array(result));

  return bytes.map(function (byte) {
    return byte.toString(16).padStart(2, "0");
  }).join("");
}


// Get registered users
function getUsers() {
  var users = localStorage.getItem("cl_users");
  return users ? JSON.parse(users) : [];
}


// Find an account by email
function findUser(email) {
  var users = getUsers();

  return users.find(function (user) {
    return user.email === email;
  }) || null;
}


// Login
var loginForm = document.getElementById("login-form");

if (loginForm) {
  var loginMessage = document.getElementById("login-message");

  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    var email = document.getElementById("email").value.trim().toLowerCase();
    var password = document.getElementById("password").value;
    var user = findUser(email);

    if (!user) {
      loginMessage.textContent = "No account found with this email. Please register first.";
      return;
    }

    var passwordHash = await hashPassword(password);

    if (passwordHash !== user.hash) {
      loginMessage.textContent = "Wrong password. Please try again.";
      return;
    }

    var session = JSON.stringify({
      first: user.first,
      email: user.email
    });

    var remember = document.getElementById("remember");

    if (remember && remember.checked) {
      localStorage.setItem("cl_session", session);
    } else {
      sessionStorage.setItem("cl_session", session);
    }

    loginMessage.className = "message ok";
    loginMessage.textContent = "Welcome back, " + user.first + "!";

    setTimeout(function () {
      window.location.href = "index.html";
    }, 1200);
  });


  // Forgot password
  var forgotLink = document.getElementById("forgot-link");
  var resetForm = document.getElementById("reset-form");

  if (forgotLink && resetForm) {
    forgotLink.addEventListener("click", function (event) {
      event.preventDefault();
      resetForm.style.display = "block";
    });

    resetForm.addEventListener("submit", async function (event) {
      event.preventDefault();

      var email = document.getElementById("reset-email").value.trim().toLowerCase();
      var newPassword = document.getElementById("new-password").value;
      var users = getUsers();
      var foundUser = users.find(function (user) {
        return user.email === email;
      });

      var resetMessage = document.getElementById("reset-message");

      if (foundUser) {
        foundUser.hash = await hashPassword(newPassword);
        localStorage.setItem("cl_users", JSON.stringify(users));

        resetMessage.className = "message ok";
        resetMessage.textContent = "Password changed. You can log in now.";
      } else {
        resetMessage.className = "message";
        resetMessage.textContent = "No account found with this email.";
      }
    });
  }
}


// Newsletter
var newsletterForm = document.getElementById("newsletter-form");

if (newsletterForm) {
  newsletterForm.addEventListener("submit", function (event) {
    event.preventDefault();

    var email = document.getElementById("newsletter-email").value;

    alert("Thank you! " + email + " is now subscribed.");
    newsletterForm.reset();
  });
}
