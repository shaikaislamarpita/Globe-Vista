
// Enter your REST Countries API Key
var apiKey = "rc_live_8cb76056fa6340cd960f68ba12853b8f";


// Search Country
function connect() {

    var searchTerm = document.getElementById("searchBox").value.trim();

    var oldContent = document.getElementById("displayArea");
    var message = document.getElementById("message");

    oldContent.textContent = "";
    message.className = "";

    if (searchTerm == "") {
        message.textContent = "Please enter a country name.";
        return;
    }

    message.textContent = "Searching...";

    var url = `https://api.restcountries.com/countries/v5/names.common?q=${encodeURIComponent(searchTerm)}`;

    fetch(url, {
        headers: {
            "Authorization": "Bearer " + apiKey
        }
    })

    .then(res => {
        if (res.status == 404) {
            return { data: { objects: [] } };
        }

        if (!res.ok) {
            throw new Error("API Error: " + res.status);
        }

        return res.json();
    })

    .then(data => display(data))

    .catch(error => {
        message.className = "error";
        message.textContent = "Unable to load country data. Check your API key and connection.";
        console.log(error);
    });

}


// Display Country Information
function display(data) {

    var oldContent = document.getElementById("displayArea");
    var message = document.getElementById("message");

    oldContent.textContent = "";

    var countries = data.data.objects;

    if (!countries || countries.length == 0) {
        message.textContent = "No country found.";
        return;
    }

    message.textContent = countries.length + " country result(s) found!";

    for (var i = 1; i <= countries.length; i++) {

        var country = countries[i-1];

        let capital = country.capitals?.[0];

        var newDiv = document.createElement("div");

        newDiv.classList.add("country-card");

        newDiv.innerHTML = `

            <img src="${country.flag?.url_svg || country.flag?.url_png || ""}"
                 alt="${country.names.common} Flag">

            <div class="country-info">

                <h3>${country.names.common}</h3>

                <p class="official-name">
                    ${country.names.official || ""}
                </p>

                <div class="info">
                    <span>🏛️ Capital</span>
                    <span>${capital?.name || "Not available"}</span>
                </div>

                <div class="info">
                    <span>👥 Population</span>
                    <span>${country.population?.toLocaleString() ?? "Not available"}</span>
                </div>

                <div class="info">
                    <span>🌍 Region</span>
                    <span>${country.region || "Not available"}</span>
                </div>

                <div class="info">
                    <span>📍 Subregion</span>
                    <span>${country.subregion || "Not available"}</span>
                </div>

                <div class="info">
                    <span>💰 Currency</span>
                    <span>${country.currencies?.[0]?.name || "Not available"}</span>
                </div>

                <div class="info">
                    <span>📐 Area</span>
                    <span>${country.area?.kilometers?.toLocaleString() ?? "N/A"} km²</span>
                </div>

                <button type="button" class="weather-btn">
                    ☀️ More Details
                </button>

                <div class="weather-box" hidden></div>

            </div>

        `;

        let button = newDiv.querySelector(".weather-btn");

        let weatherBox = newDiv.querySelector(".weather-box");

        button.onclick = function() {
            showWeather(capital, weatherBox, this);
        };

        oldContent.appendChild(newDiv);

    }

}


// Fetch Weather Information
function showWeather(capital, weatherBox, button) {

    if (weatherBox.hidden == false) {

        weatherBox.hidden = true;
        button.textContent = "☀️ More Details";

        return;
    }

    weatherBox.hidden = false;
    button.textContent = "Hide Weather";

    if (!capital || !capital.coordinates) {
        weatherBox.textContent = "Weather information is not available.";
        return;
    }

    var latitude = capital.coordinates.lat;
    var longitude = capital.coordinates.lng;

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        weatherBox.textContent = "Location is not available.";
        return;
    }

    weatherBox.textContent = "Loading weather...";

    button.disabled = true;

    var url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code&timezone=auto`;

    fetch(url)

    .then(res => {
        if (!res.ok) {
            throw new Error("Weather request failed.");
        }

        return res.json();
    })

    .then(data => displayWeather(data, capital.name, weatherBox))

    .catch(error => {
        weatherBox.textContent = "Unable to load weather information.";
        console.log(error);
    })

    .finally(() => {
        button.disabled = false;
    });

}


// Display Weather Information
function displayWeather(data, capital, weatherBox) {

    var weather = data.current;

    weatherBox.innerHTML = `

        <h4>🌤️ Weather in ${capital}</h4>

        <p class="temperature">
            ${weather.temperature_2m}°C
        </p>

        <p class="condition">
            ${getCondition(weather.weather_code)}
        </p>

        <div class="info">
            <span>🌡️ Feels Like</span>
            <span>${weather.apparent_temperature}°C</span>
        </div>

        <div class="info">
            <span>💧 Humidity</span>
            <span>${weather.relative_humidity_2m}%</span>
        </div>

        <div class="info">
            <span>💨 Wind Speed</span>
            <span>${weather.wind_speed_10m} km/h</span>
        </div>

    `;

}


// Weather Condition
function getCondition(code) {

    if (code == 0) return "☀️ Clear Sky";

    if (code == 1) return "🌤️ Mainly Clear";

    if (code == 2) return "⛅ Partly Cloudy";

    if (code == 3) return "☁️ Overcast";

    if (code == 45 || code == 48) return "🌫️ Foggy";

    if (code >= 51 && code <= 57) return "🌦️ Drizzle";

    if (code >= 61 && code <= 67) return "🌧️ Rain";

    if (code >= 71 && code <= 77) return "❄️ Snow";

    if (code >= 80 && code <= 82) return "🌧️ Rain Showers";

    if (code == 85 || code == 86) return "🌨️ Snow Showers";

    if (code >= 95 && code <= 99) return "⛈️ Thunderstorm";

    return "Unknown Weather Condition";

}


// Search by pressing Enter
document.getElementById("searchBox").addEventListener("keydown", function(event) {

    if (event.key == "Enter") {
        connect();
    }

});
