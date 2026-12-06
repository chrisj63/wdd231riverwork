const dateInput = document.getElementById("#availableDate");
const tableBody = document.getElementById("#dateTableBody");
const getDataButton = document.getElementById("#getReservoirData");

const [inflowJson, storageJson, releaseJson, elevationJson] =
    await Promise.all([
        fetch("../js/JSON%20Files/fg-inflow.JSON").then((response) => response.json()),
        fetch("../js/JSON%20Files/fg-storage.JSON").then((response) => response.json()),
        fetch("../js/JSON%20Files/fg-total-release.JSON").then((response) => response.json()),
        fetch("../js/JSON%20Files/fg-storage-elevation.JSON").then((response) => response.json())
    ]);

function getDateRange(selectedDate) {
    const startDate = new Date(selectedDate + "T00:00:00");

    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 6);

    const formattedEndDate = endDate.toLocaleDateString("en-CA");

    return {
        startDate: selectedDate,
        endDate: formattedEndDate
    };

}

function filterReservoirData(jsonData, startDate, endDate) {
    const filteredData = jsonData.filter((record) => {
        return record[0] >= startDate && record[0] <= endDate;
    });
    return filteredData;
}








dateInput.addEventListener("input", function () {
    const selectedDate = dateInput.value;

    if (!selectedDate) return;

    const endDate = new Date(selectedDate + "T00:00:00");
    endDate.setDate(endDate.getDate() + 6);

    const formattedEndDate =
        `${endDate.getFullYear()}-${string(endDate.getMonth())}`
});

const tableBody = document.querySelector("dateTableBody");



console.log(inflowJson.Date);
console.log(storageJson.Date);
console.log(releaseJson.Date);
console.log(elevationJson.Date);














