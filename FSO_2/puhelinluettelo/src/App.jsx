import { useState, useEffect } from "react";
import personService from "./services/persons";

const Filter = ({ filter, onChange }) => {
    return (
        <div>
            filter shown with <input value={filter} onChange={onChange} />
        </div>
    );
};

const PersonForm = ({
    onSubmit,
    newName,
    onNameChange,
    newNumber,
    onNumberChange,
}) => {
    return (
        <form onSubmit={onSubmit}>
            <div>
                name: <input value={newName} onChange={onNameChange} />
            </div>
            <div>
                number: <input value={newNumber} onChange={onNumberChange} />
            </div>
            <div>
                <button type="submit">add</button>
            </div>
        </form>
    );
};

const Persons = ({ persons, onDelete }) => {
    return (
        <ul>
            {persons.map((person) => (
                <li key={person.id}>
                    {person.name} {person.number}
                    <button onClick={() => onDelete(person.id, person.name)}>delete</button>
                </li>
            ))}
        </ul>
    );
};

const Notification = ({ message, type }) => {
    if (!message) {
        return null;
    }

    return (
        <div className={type}>{message}</div>
    );
}

const App = () => {
    const [persons, setPersons] = useState([]);

    const [newName, setNewName] = useState("");
    const [newNumber, setNewNumber] = useState("");
    const [filter, setFilter] = useState("");

    const [notification, setNotification] = useState(null);

    useEffect(() => {
        personService
            .getAll()
            .then(initialPersons => {
                setPersons(initialPersons);
            });
    }, []);

    const showNotification = (message, type = "success") => {
        setNotification({ message, type });
        setTimeout(() => {
            setNotification(null);
        }, 5000);
    };

    const addName = (event) => {
        event.preventDefault();

        const existingPerson = persons.find((person) => person.name.toLowerCase() === newName.toLowerCase());

        if (existingPerson) {
            if (window.confirm(`${newName} is already added to phonebook, replace the old number with a new one?`)) {
                const changedPerson = { ...existingPerson, number: newNumber }; 

                personService
                    .update(existingPerson.id, changedPerson)
                    .then(returnedPerson => {
                        setPersons(persons.map(person => person.id !== existingPerson.id ? person : returnedPerson));
                        setNewName("");
                        setNewNumber("");
                        showNotification(`Updated ${returnedPerson.name}'s number`);
                    })
                    .catch(() => {
                        showNotification(
                            `Information of ${existingPerson.name} has already been removed from server`,
                            "error"
                        );
                        setPersons(persons.filter(person => person.id !== existingPerson.id));
                    });
            }
            return;
        }

        const nameObject = {
            name: newName,
            number: newNumber,
        };

        personService
            .create(nameObject)
            .then(returnedPerson => {
                setPersons(persons.concat(returnedPerson));
                setNewName("");
                setNewNumber("");
                showNotification(`Added ${returnedPerson.name}`);
            });
    };

    const handleDelete = (id, name) => {
        if (window.confirm(`Delete ${name}?`)) {
            personService
                .remove(id)
                .then(() => {
                    setPersons(persons.filter((person) => person.id !== id));
                    showNotification(`Deleted ${name}`);
                });
        };
    };

    const personsToShow = persons.filter((person) =>
        person.name.toLowerCase().includes(filter.toLowerCase()),
    );

    return (
        <div>
            <h2>Phonebook</h2>

            <Notification
                message={notification ? notification.message : null}
                type={notification ? notification.type : null}
            />

            <Filter
                filter={filter}
                onChange={(event) => setFilter(event.target.value)}
            />

            <h2>Add a new</h2>

            <PersonForm
                onSubmit={addName}
                newName={newName}
                newNumber={newNumber}
                onNameChange={(e) => setNewName(e.target.value)}
                onNumberChange={(e) => setNewNumber(e.target.value)}
            />
            <h2>Numbers</h2>

            <Persons persons={personsToShow} onDelete={handleDelete} />
        </div>
    );
};

export default App;
