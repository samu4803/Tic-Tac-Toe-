import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';


import { GameComponent } from './game/game.component';
import { RouterOutlet } from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { HttpClientModule } from '@angular/common/http';


@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule,HttpClientModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
   providers:[
 // other modules
]
})

export class AppComponent implements OnInit{
ngOnInit(): void {
}
}
