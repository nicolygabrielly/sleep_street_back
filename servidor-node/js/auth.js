// Formulário de Login
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    console.log("Login:", { email, password });
    alert("Login realizado com sucesso!");
    // window.location.href = "./index.html";
  });
}

// Formulário de Cadastro
const signupForm = document.getElementById("signupForm");
if (signupForm) {
  signupForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("name").value;
    const email = document.getElementById("signupEmail").value;
    const birthdate = document.getElementById("birthdate").value;
    const password = document.getElementById("signupPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const terms = document.getElementById("terms").checked;

    let isValid = true;

    // Limpar erros anteriores
    document.querySelectorAll(".error-message").forEach((el) => {
      el.classList.remove("show");
      el.textContent = "";
    });

    // Validação de maioridade (RF01)
    if (birthdate) {
      const birthDate = new Date(birthdate);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();

      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }

      if (age < 18) {
        const birthdateError = document.getElementById("birthdateError");
        birthdateError.textContent = "Você deve ter no mínimo 18 anos para se cadastrar.";
        birthdateError.classList.add("show");
        isValid = false;
      }
    }

    // Validação de senha (RFN 01.01: mínimo 8 caracteres, letras e números)
    const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(password)) {
      const passwordError = document.getElementById("signupPasswordError");
      passwordError.textContent = "Senha deve ter 8+ caracteres, letras e números.";
      passwordError.classList.add("show");
      isValid = false;
    }

    // Validação de confirmação de senha
    if (password !== confirmPassword) {
      const confirmPasswordError = document.getElementById("confirmPasswordError");
      confirmPasswordError.textContent = "As senhas não conferem.";
      confirmPasswordError.classList.add("show");
      isValid = false;
    }

    // Validação de termos
    if (!terms) {
      const termsError = document.getElementById("termsError");
      termsError.textContent = "Você deve aceitar os termos de serviço.";
      termsError.classList.add("show");
      isValid = false;
    }

    if (isValid) {
      console.log("Cadastro:", { name, email, birthdate, password });
      alert("Conta criada com sucesso!");
      // window.location.href = "./login.html";
    }
  });

  // Validação de maioridade em tempo real
  document.getElementById("birthdate").addEventListener("change", function (e) {
    const birthdateError = document.getElementById("birthdateError");
    const birthDate = new Date(e.target.value);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    if (age < 18) {
      birthdateError.textContent = "Você deve ter no mínimo 18 anos.";
      birthdateError.classList.add("show");
    } else {
      birthdateError.classList.remove("show");
    }
  });
}