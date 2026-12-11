import {createApp,h,shallowRef} from 'vue';
export function mount() {
  const tasks = shallowRef([]);
  createApp({setup:()=>()=>h('ul',tasks.value.map(t=>h('li',{key:t.id,'data-id':t.id},[
    h('span',t.name), h('small',t.priority), h('button',{class:'edit'},'Edit'), h('button',{class:'remove'},'Delete')
  ])))}).mount('#mount');
  return next => {tasks.value = next;};
}
