import { Component } from '@angular/core';
 
@Component({
  selector: 'app-books',
  templateUrl: './books.html',
  styleUrl: './books.css',
})
export class Books {
  categories = ['All', 'Novels', 'Self-Development'];
  selected = 'All';
 
  selectCategory(c: string) {
    this.selected = c;
  }
}
