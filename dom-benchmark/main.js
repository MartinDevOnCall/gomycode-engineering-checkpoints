const loaders = {
  React: () => import('./react.jsx'), Angular: () => import('./angular.js'),
  Vue: () => import('./vue.js'), Svelte: () => import('./svelte.js')
};
async function start() {
  const requested = new URLSearchParams(location.search).get('app');
  const framework = Object.hasOwn(loaders, requested) ? requested : 'React';
  document.querySelector('#framework').textContent = framework;
  const {mount} = await loaders[framework]();
  const render = await mount();
  const name = document.querySelector('#name'), priority = document.querySelector('#priority');
  let tasks = [], nextId = 1, editing = null;
  function replace(next) { tasks = next; render(tasks); }
  document.querySelector('#entry').onsubmit = e => {
    e.preventDefault();
    const title = name.value.trim();
    if (!title) return;
    const changes = {name: title, priority: priority.value};
    replace(editing === null ? [...tasks, {id: nextId++, ...changes}] :
      tasks.map(t => t.id === editing ? {...t, ...changes} : t));
    editing = null; name.value = ''; priority.value = 'Normal';
  };
  document.querySelector('#mount').onclick = e => {
    const row = e.target.closest('li[data-id]');
    if (!row) return;
    const id = Number(row.dataset.id);
    if (e.target.matches('.remove')) {
      replace(tasks.filter(t => t.id !== id));
      if (editing === id) {editing = null; name.value = ''; priority.value = 'Normal';}
    }
    if (e.target.matches('.edit')) {
      const task = tasks.find(t => t.id === id);
      editing = id; name.value = task.name; priority.value = task.priority; name.focus();
    }
  };
  window.taskBench = {
    seed(count) {
      nextId = count + 1; editing = null;
      replace(Array.from({length:count}, (_,i) => ({id:i+1,name:'Task '+(i+1),priority:'Normal'})));
    },
    update() {replace(tasks.map((t,i) => i < 50 ? {...t,name:'Edited '+t.id,priority:'High'} : t));},
    remove() {replace(tasks.slice(50));}
  };
}
start();
