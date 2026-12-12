function getSession() {
  try {
    var saved = sessionStorage.getItem("cl_session") || localStorage.getItem("cl_session");
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    return null;
  }
}


if (document.body.hasAttribute("data-protected")) {
  if (getSession() === null) {
    sessionStorage.setItem("cl_next", window.location.pathname.split("/").pop());
    sessionStorage.setItem("cl_notice", "Please log in to see this page.");
    window.location.replace("login.html");
  } else {
    document.body.style.visibility = "visible";
  }
}


var loginLink = document.querySelector('#nav-links a[href="login.html"]');

if (loginLink && getSession() !== null) {
  loginLink.textContent = "Logout";

  loginLink.addEventListener("click", function (event) {
    event.preventDefault();
    sessionStorage.removeItem("cl_session");
    localStorage.removeItem("cl_session");
    window.location.href = "index.html";
  });
}


var menuBtn = document.getElementById("menu-btn");
var navLinks = document.getElementById("nav-links");

if (menuBtn && navLinks) {
  menuBtn.addEventListener("click", function () {
    navLinks.classList.toggle("open");

    var isOpen = navLinks.classList.contains("open");
    menuBtn.setAttribute("aria-expanded", isOpen);
  });
}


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
  clearInterval(sliderTimer);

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
      startSlider();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      showSlide(currentSlide - 1);
      startSlider();
    });
  }

  dots.forEach(function (dot) {
    dot.addEventListener("click", function () {
      var slideNumber = Number(this.getAttribute("data-slide"));

      if (!Number.isNaN(slideNumber)) {
        showSlide(slideNumber);
        startSlider();
      }
    });
  });

  showSlide(0);
  startSlider();
}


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


async function hashPassword(password) {
  var data = new TextEncoder().encode(password);
  var result = await crypto.subtle.digest("SHA-256", data);
  var bytes = Array.from(new Uint8Array(result));

  return bytes.map(function (byte) {
    return byte.toString(16).padStart(2, "0");
  }).join("");
}


function getUsers() {
  try {
    var savedUsers = localStorage.getItem("cl_users");
    return savedUsers ? JSON.parse(savedUsers) : [];
  } catch (error) {
    return [];
  }
}


function findUser(email) {
  var users = getUsers();

  return users.find(function (user) {
    return user.email === email;
  }) || null;
}


var loginForm = document.getElementById("login-form");

if (loginForm) {
  var loginMessage = document.getElementById("login-message");

  var notice = sessionStorage.getItem("cl_notice");

  if (notice && loginMessage) {
    loginMessage.textContent = notice;
    sessionStorage.removeItem("cl_notice");
  }

  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    var emailInput = document.getElementById("email");
    var passwordInput = document.getElementById("password");
    var remember = document.getElementById("remember");

    if (!emailInput || !passwordInput || !loginMessage) return;

    var email = emailInput.value.trim().toLowerCase();
    var password = passwordInput.value;
    var user = findUser(email);

    loginMessage.className = "message";

    if (!user) {
      loginMessage.textContent = "No account found with this email. Please register first.";
      return;
    }

    try {
      var passwordHash = await hashPassword(password);

      if (passwordHash !== user.hash) {
        loginMessage.textContent = "Wrong password. Please try again.";
        return;
      }

      var session = JSON.stringify({
        first: user.first,
        email: user.email
      });

      if (remember && remember.checked) {
        localStorage.setItem("cl_session", session);
        sessionStorage.removeItem("cl_session");
      } else {
        sessionStorage.setItem("cl_session", session);
        localStorage.removeItem("cl_session");
      }

      loginMessage.className = "message ok";
      loginMessage.textContent = "Welcome back, " + user.first + "!";

      var nextPage = sessionStorage.getItem("cl_next") || "index.html";
      sessionStorage.removeItem("cl_next");

      setTimeout(function () {
        window.location.href = nextPage;
      }, 1200);

    } catch (error) {
      loginMessage.textContent = "Something went wrong. Please try again.";
    }
  });


  var forgotLink = document.getElementById("forgot-link");
  var resetForm = document.getElementById("reset-form");

  if (forgotLink && resetForm) {
    forgotLink.addEventListener("click", function (event) {
      event.preventDefault();
      resetForm.style.display = "block";
    });

    resetForm.addEventListener("submit", async function (event) {
      event.preventDefault();

      var emailInput = document.getElementById("reset-email");
      var passwordInput = document.getElementById("new-password");
      var resetMessage = document.getElementById("reset-message");

      if (!emailInput || !passwordInput || !resetMessage) return;

      var email = emailInput.value.trim().toLowerCase();
      var newPassword = passwordInput.value;
      var users = getUsers();

      var foundUser = users.find(function (user) {
        return user.email === email;
      });

      resetMessage.className = "message";

      if (!foundUser) {
        resetMessage.textContent = "No account found with this email.";
        return;
      }

      try {
        foundUser.hash = await hashPassword(newPassword);
        localStorage.setItem("cl_users", JSON.stringify(users));

        resetMessage.className = "message ok";
        resetMessage.textContent = "Password changed. You can log in now.";

        resetForm.reset();

      } catch (error) {
        resetMessage.textContent = "Something went wrong. Please try again.";
      }
    });
  }
}


var newsletterForm = document.getElementById("newsletter-form");

if (newsletterForm) {
  newsletterForm.addEventListener("submit", function (event) {
    event.preventDefault();

    var emailInput = document.getElementById("newsletter-email");

    if (!emailInput) return;

    var email = emailInput.value.trim();

    if (!email) return;

    alert("Thank you! " + email + " is now subscribed.");

    newsletterForm.reset();
  });
}