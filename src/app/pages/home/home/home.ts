import { Component } from '@angular/core';
import { Hero } from '../components/hero/hero';
import { PopularDishes } from './components/popular-dishes/popular-dishes';
import { AboutUs } from './components/about-us/about-us';


@Component({
  selector: 'app-home',
  standalone: true,
  imports: [Hero, PopularDishes, AboutUs],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home {}