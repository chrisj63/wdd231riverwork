const dateInput = document.getElementById("availableDate");
const inflowJSON = await response.json();

console.log(inflowJSON.getJSONData);


const [inflowJson, storageJson, releaseJson, elevationJson] = 
    await Promise.all([
        fetch("../js/JSON%20Files/fg-inflow.JSON").then((response) => response.json()),
        fetch("../js/JSON%20Files/fg-storage.JSON").then((response) => response.json()),
        fetch("../js/JSON%20Files/fg-total-release.JSON").then((response) => response.json()),
        fetch("../js/JSON%20Files/fg-storage-elevation.JSON").then((response) => response.json())
    ]);
    



dateInput.addEventListener("input", function (event) {
    const selectedDate = dateInput.value;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const availableDate = new Date(selectedDate);

})



console.log(inflowJson.Date);
console.log(storageJson.Date);
console.log(releaseJson.Date);
console.log(elevationJson.Date);














