import { useState, useEffect } from "react";
import axios from "axios";

const Country = ({ country }) => {
    const [weather, setWeather] = useState(null);

    useEffect(() => {
        const apiKey = import.meta.env.VITE_WEATHER_KEY;
        axios
            .get(`https://api.openweathermap.org/data/2.5/weather?q=${country.capital[0]}&units=metric&appid=${apiKey}`)
            .then((response) => {
                setWeather(response.data);
            })
    }, [country]);

    return (
        <div>
            <h1>{country.name.common}</h1>
            <div>capital {country.capital[0]}</div>
            <div>area {country.area}</div>
    
            <h2>Languages</h2>
            <ul>
                {Object.values(country.languages).map(language => (
                    <li key={language}>{language}</li>
                ))}
            </ul>

            <img src={country.flags.png} alt={`flag of ${country.name.common}`} />
            {weather && (
                <div>
                    <h2>Weather in {country.capital[0]}</h2>
                    <p>Temperature: {weather.main.temp}°C</p>
                    <img src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}.png`} alt="weather icon" />
                    <div>Wind: {weather.wind.speed} m/s</div>
                </div>
            )}
        </div>
    )
}
            

const Countries = ({ countries, onShow }) => {
    if (countries.length > 10) {
        return <p>Too many matches, specify another filter</p>
    } if (countries.length > 1) {
        return (
            <div>
                {countries.map((country) => (
                    <div key={country.cca3}>
                        {country.name.common}
                        <button onClick={() => onShow(country.name.common)}>show</button>
                    </div>
                ))}
            </div>
        )
    }

    if (countries.length === 1) {
        return <Country country={countries[0]} />
    }

    return null
}

const App = () => {

const [countries, setCountries] = useState([]);
const [filter, setFilter] = useState("");

useEffect(() => {
  axios
      .get("https://studies.cs.helsinki.fi/restcountries/api/all")
      .then((response) => {
          setCountries(response.data);
      });
}, []);

const countriesToShow = countries.filter((country) =>
    country.name.common.toLowerCase().includes(filter.toLowerCase())
    )

    return (
        <div> find countries <input value={filter} onChange={e => setFilter(e.target.value)} />
            <Countries countries={countriesToShow} onShow={setFilter} />
        </div>
    )

}
export default App;