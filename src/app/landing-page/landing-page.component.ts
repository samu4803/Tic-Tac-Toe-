import { Component, ElementRef, ViewChild, viewChild } from '@angular/core';
import { GameComponent } from '../game/game.component';
import { CommonModule } from '@angular/common';  
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-landing-page',
  imports: [GameComponent,CommonModule,FormsModule],
  templateUrl: './landing-page.component.html',
  styleUrl: './landing-page.component.css'
})
export class LandingPageComponent {
  @ViewChild("player1") player1Input!:HTMLInputElement;
  @ViewChild("player2") player2Input!:ElementRef;
loadGame:boolean=false
loadRobot:boolean=false
isPlayer1:boolean=false
player1Name:String="";
player2Name:String="";
playingWith(isRobot:boolean){
  this.loadRobot=isRobot;
    let landingPage=document.getElementById("landingPage")!;
    let choosePlayer=document.getElementById("choosePlayer")!;
    let insertPlayerName=document.getElementById("insertPlayerName")!;
  landingPage.style.display="none";
  choosePlayer.style.visibility="visible";
  if (!isRobot) {
    insertPlayerName.style.visibility="visible";
  }
}
playerSelection(isPlayer1:boolean){
  this.isPlayer1=isPlayer1;
  document.getElementsByTagName("main")![0].remove();
  if (!this.loadRobot) {
    // console.log(this.player1Input.)
    console.log(this.player1Name)
  }
  this.loadGame=true;
}





}
