import { Component, inject } from '@angular/core';
import { CartService } from '../../services/cart';
import { AuthService } from '../../services/auth';
 
@Component({
  selector: 'app-books',
  templateUrl: './books.html',
  styleUrl: './books.css',
})
export class Books {
  cart = inject(CartService);
  auth = inject(AuthService);
  categories = ['All', 'Novels', 'Self-Development'];
  selected = 'All';
 
  selectCategory(c: string) {
    this.selected = c;
  }
 
  addTestBook() {
    this.cart.add({ _id: 'test1', title: 'Test Book', author: 'Me', price: 10,
      category: 'Novels', description: '', cover: '#999999' });
  }
}
