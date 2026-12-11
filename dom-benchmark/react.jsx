import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
export function mount() {
  return new Promise(resolve => {
    function List() {
      const [tasks, set] = useState([]);
      React.useEffect(() => {resolve(set);}, []);
      return <ul>{tasks.map(t => <li data-id={t.id} key={t.id}><span>{t.name}</span><small>{t.priority}</small><button className="edit">Edit</button><button className="remove">Delete</button></li>)}</ul>;
    }
    createRoot(document.querySelector('#mount')).render(<List/>);
  });
}
