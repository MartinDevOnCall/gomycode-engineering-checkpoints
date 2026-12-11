<script>
  export let tasks = [];
</script>
<ul>{#each tasks as t (t.id)}<li data-id={t.id}><span>{t.name}</span><small>{t.priority}</small><button class="edit">Edit</button><button class="remove">Delete</button></li>{/each}</ul>
