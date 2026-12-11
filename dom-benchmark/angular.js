import 'zone.js';
import '@angular/compiler';
import {Component,enableProdMode} from '@angular/core';
import {CommonModule} from '@angular/common';
import {bootstrapApplication} from '@angular/platform-browser';
enableProdMode();
class List {
  constructor() {this.tasks = [];}
  key(_, t) {return t.id;}
}
Component({selector:'task-list',standalone:true,imports:[CommonModule],
  template:'<ul><ng-container *ngIf="tasks.length"><li *ngFor="let t of tasks; trackBy: key" [attr.data-id]="t.id"><span>{{t.name}}</span><small>{{t.priority}}</small><button class="edit">Edit</button><button class="remove">Delete</button></li></ng-container></ul>'
})(List);
export async function mount() {
  const app = await bootstrapApplication(List);
  return next => {app.components[0].instance.tasks = next; app.tick();};
}
