const dateInput = document.getElementById("availableDate");



dateInput.addEventListener("input", function (event) {
    const selectedDate = dateInput.value;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const availableDate = new Date(selectedDate);

})


















