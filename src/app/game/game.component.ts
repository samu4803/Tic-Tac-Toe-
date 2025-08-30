import { Component, Input, OnInit } from '@angular/core';
declare let speechCommands: any;
import { HttpClientModule } from '@angular/common/http';
import { HttpClient, provideHttpClient } from '@angular/common/http';


// import {} from ""
import * as handPoseDetection from "@tensorflow-models/hand-pose-detection";

@Component({
  selector: 'app-game',
  imports: [HttpClientModule],
  templateUrl: './game.component.html',
  styleUrl: './game.component.css'
})
export class GameComponent implements OnInit {
     constructor(private http: HttpClient) {}

  ngOnInit(): void {
     this.http.get<any[]>('http://localhost:3000/',{params:{
      "won":"0"
    }}).subscribe(data => {
    console.log("Called",data)
    });
    this.initialize(false).then(() => {
      this.isUser1 = this.isPlayer1;
      const loadingIndicator = document.getElementById("loadingIndicator");
      loadingIndicator!.remove();
      this.startDetecting(false);
    });
  }

  @Input() isRobot: boolean = false;
  @Input() isPlayer1: boolean = false;
  @Input() isAudioSelection: boolean = false;

  scoreCollection:any;
  isUser1: boolean = false
  videoDetector: handPoseDetection.HandDetector | null = null;
  audioDetector: any | null = null;
  boxes: (HTMLElement | null)[][] = []
  handIndicator: HTMLElement | null = null;
  arrowIndicator: HTMLElement | null = null;
  gameLoop: ReturnType<typeof setInterval> | null = null;
  webCam: HTMLVideoElement | null = null;
  boxSelectedX: number = 1;
  boxSelectedY: number = 1;
  currentlySelectedBox: HTMLElement | null = null;
  handDetected = false;
  voiceDetected = false
  confirmBoxSelectionCount = 0
  user1Sign = "✖"
  user2Sign = "O"
  boxSelectedNo = 0
  gameloopInterval = 500
  confirmingInterval = 6

  // async run() {
  //   this.boxes = [
  //     [document.getElementById("box1"), document.getElementById("box2"), document.getElementById("box3"),],
  //     [document.getElementById("box4"), document.getElementById("box5"), document.getElementById("box6"),],
  //     [document.getElementById("box7"), document.getElementById("box8"), document.getElementById("box9"),],
  //   ]
  //   this.handIndicator = document.getElementById("handIndicator")
  //   this.arrowIndicator = document.getElementById("arrowIndicator")
  //   const model = handPoseDetection.SupportedModels.MediaPipeHands;
  //   const detectorConfig: handPoseDetection.MediaPipeHandsMediaPipeModelConfig = {
  //     runtime: 'mediapipe',
  //     modelType: 'full',
  //     solutionPath: "https://cdn.jsdelivr.net/npm/@mediapipe/hands/"
  //   };
  //   this.videoDetector = await handPoseDetection.createDetector(model, detectorConfig);
  // }

  robotAnalysis(boxes: (HTMLElement | null)[][], user1: boolean) {
    let randomX: number = Math.floor(Math.random() * 3)
    let randomY: number = Math.floor(Math.random() * 3)

    if (boxes[randomY][randomX]!.innerHTML == "") {
      this.fillSelectBox(boxes, randomX, randomY, user1)
    }
    else {
      this.robotAnalysis(boxes, user1)
    }
  }

  deSelectBox(isAudio: boolean = false) {
    this.arrowIndicator!.innerHTML = ""
    if (isAudio) {
      this.handIndicator!.innerHTML = " No Voice Detected  "
      this.voiceDetected = false;
    } else {
      this.handIndicator!.innerHTML = " No Hand Detected  "
      this.handDetected = false;
      this.confirmBoxSelectionCount = 0;
    }
    if (this.currentlySelectedBox != null) {
      this.selectBox(this.boxes, this.boxSelectedX, this.boxSelectedY, false,);
      this.currentlySelectedBox = null;
    }
  }
  selectBox(boxes: (HTMLElement | null)[][], boxX: Number, boxY: Number, isSelected: boolean, confirmingSelection: boolean = false) {
    this.currentlySelectedBox = boxes[parseInt(boxY.toString())][parseInt(boxX.toString())];
    this.currentlySelectedBox!.style.setProperty("--selected", isSelected ? confirmingSelection ? "0.5rem solid purple" : "0.5rem solid green" : "0.5rem solid transparent")
  }
  canSelectBox(box: HTMLElement | null) {
    if (box!.innerHTML != this.user1Sign && box!.innerHTML != this.user2Sign) {
      return true;
    }
    return false;
  }
  fillSelectBox(boxes: (HTMLElement | null)[][], boxX: Number, boxY: Number, user1: boolean) {
    this.currentlySelectedBox = boxes[parseInt(boxY.toString())][parseInt(boxX.toString())];
    this.currentlySelectedBox!.innerHTML = user1 ? "✖" : "O";
    this.currentlySelectedBox!.style.fontSize = "6.5rem";
    this.currentlySelectedBox!.style.display = "flex";
    this.currentlySelectedBox!.style.justifyContent = "center";
    this.currentlySelectedBox!.style.alignItems = "center";
    this.selectBox(boxes, boxX, boxY, false)
    this.currentlySelectedBox = null;
  }
  gestureDetector(model: handPoseDetection.Hand[], boxes: (HTMLElement | null)[][]) {
    if (model[0]["keypoints"][5]["x"] - model[0]["keypoints"][8]["x"] < 35 && model[0]["keypoints"][5]["x"] - model[0]["keypoints"][8]["x"] > -35)
      if ((model[0]["keypoints"][5]["y"] > model[0]["keypoints"][8]["y"]))
        return "up";
      else
        return "down";

    if (model[0]["keypoints"][5]["y"] - model[0]["keypoints"][8]["y"] < 35 && model[0]["keypoints"][5]["y"] - model[0]["keypoints"][8]["y"] > -35)
      if ((model[0]["keypoints"][5]["x"] > model[0]["keypoints"][8]["x"]))
        return "right";
      else
        return "left";
    return;
  }
  creditScreen(user1: boolean, draw: boolean = false) {
    let credit = document.getElementById("credit")!;
    let table = document.getElementsByTagName("table")[0];
    this.arrowIndicator!.innerHTML = ""
    this.handIndicator!.innerHTML = ""
    credit.style.visibility = "visible";
    table.style.visibility = "hidden";
    credit.innerHTML = draw ? "DRAW" : user1 ? "PLAYER 1 WON" : "PLAYER 2 WON";
    credit.style.color = "white"
    credit.style.fontSize = "7rem"
    let reset = document.createElement("button")
    reset.innerHTML = "RESTART"
    reset.style.width = "10rem"
    reset.style.height = "5rem"
    reset.style.borderRadius = "5rem"
    reset.style.fontSize = "1.5rem"
    reset.style.border = "none"
    reset.style.color = "white"
    reset.style.backgroundColor = "crimson"
    reset.style.boxShadow = "0px 5px 5px  black"
    reset.onclick = () => {
      this.isUser1 = this.isPlayer1;
      this.boxes.forEach(ele => ele.forEach(element => {
        element!.innerHTML = ""
        element!.style.setProperty("--selected", "0.5rem solid transparent")
      }))
      credit.innerHTML = ""
      this.boxSelectedNo = 0;
      credit.style.visibility = "hidden";
      table.style.visibility = "visible";
      reset.remove();
      this.startGame()
    }
    credit.appendChild(reset);

  }
  analyzeGame(boxes: (HTMLElement | null)[][]) {
    // Row Matching
    for (let ele of boxes)
      if (ele.every(temp => (temp!.innerHTML == this.user1Sign || temp!.innerHTML == this.user2Sign) && (ele[0]!.innerHTML == temp!.innerHTML)))
        return true;

    // Column Selection
    for (let i = 0; i < boxes[0].length; i++) {
      if (boxes.every(temp => (temp[i]!.innerHTML == this.user1Sign || temp[i]!.innerHTML == this.user2Sign) && boxes[0][i]!.innerHTML == temp[i]!.innerHTML))
        return true
    }

    let temp: (HTMLElement | null)[] = [];
    //Right Diagonal Matching
    for (let i = 0; i < boxes.length; i++) {
      temp.push(boxes[i][i]);
    }
    if (temp.every(ele => (ele!.innerHTML == this.user1Sign || ele!.innerHTML == this.user2Sign) && temp[0]!.innerHTML == ele!.innerHTML))
      return true;

    // left Diagonal Matching
    temp = []
    for (let i = 0, j = boxes.length - 1; i < boxes.length, j >= 0; i++, j--)
      temp.push(boxes[i][j])
    if (temp.every(ele => (ele!.innerHTML == this.user1Sign || ele!.innerHTML == this.user2Sign) && temp[0]!.innerHTML == ele!.innerHTML))
      return true;

    return false;
  }

  didWon(boxes: (HTMLElement | null)[][], boxSelected: number, user1: boolean) {

    if (boxSelected > 3 && this.analyzeGame(boxes)) {
      this.creditScreen(user1)
      return true;
    } else if (boxSelected >= 9) {
      this.creditScreen(user1, true)
      return true;
    }
    return false;

  }

  applyboxBorder() {
    console.log("CALLED")
    this.boxes.forEach((ele) => { ele.forEach((element) => element!.style.border = "0.5rem solid white") });
    this.boxes[0][0]!.style.borderTop = "0.5rem solid transparent";
    this.boxes[0][0]!.style.borderLeft = "0.5rem solid transparent"
    this.boxes[0][1]!.style.borderTop = "0.5rem solid transparent";
    this.boxes[0][2]!.style.borderTop = "0.5rem solid transparent";
    this.boxes[0][2]!.style.borderRight = "0.5rem solid transparent";

    this.boxes[1][0]!.style.borderLeft = "0.5rem solid transparent"
    this.boxes[1][2]!.style.borderRight = "0.5rem solid transparent";

    this.boxes[2][0]!.style.borderBottom = "0.5rem solid transparent";
    this.boxes[2][0]!.style.borderLeft = "0.5rem solid transparent"
    this.boxes[2][1]!.style.borderBottom = "0.5rem solid transparent";
    this.boxes[2][2]!.style.borderBottom = "0.5rem solid transparent";
    this.boxes[2][2]!.style.borderRight = "0.5rem solid transparent";


  }
  async initiateWebCam() {
    this.webCam = document.getElementById("webcam") as HTMLVideoElement;
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    this.webCam.srcObject = stream;
    this.webCam.style.width = "15rem"
    this.webCam.style.aspectRatio = "16/9"
    await this.webCam.play()
  }
  startGame(isAudio: boolean = false) {
    if (isAudio) {
      this.audioDetector.listen((result: any | null) => {
        if (result != null) {
          let resultIndex = 0;
          result.scores.forEach((element: number, index: number) => {
            if (element > result.scores[resultIndex]) {
              resultIndex = index - 1;
            }
          });
          this.handIndicator!.innerHTML = this.isUser1 ? " Player1  Audio Detected:" : " Player2  Audio Detected:"
          this.arrowIndicator!.innerHTML = this.audioDetector.wordLabels()[resultIndex];
          let voiceTimeOut: any | null;
          if (!this.voiceDetected) {
            this.voiceDetected = true;
            this.boxSelectedX = 1;
            this.boxSelectedY = 1;
            this.selectBox(this.boxes, this.boxSelectedX, this.boxSelectedY, true,);
            voiceTimeOut = setTimeout(() => { this.deSelectBox(isAudio) }, 3000);
          } else {
            const position = this.audioDetector.wordLabels()[resultIndex];
            let temp = -1;
            switch (position) {
              case "up":
                this.arrowIndicator!.innerHTML = " UP"
                temp = this.boxSelectedY
                if (this.boxSelectedY > 0)
                  this.boxSelectedY--;
                if (temp != this.boxSelectedY)
                  this.selectBox(this.boxes, this.boxSelectedX, temp, false,);
                this.selectBox(this.boxes, this.boxSelectedX, this.boxSelectedY, true,);
                clearTimeout(voiceTimeOut);
                voiceTimeOut = setTimeout(() => { this.deSelectBox(isAudio) }, 3000);
                break;
              case "down":
                this.arrowIndicator!.innerHTML = " DOWN"
                temp = this.boxSelectedY;
                if (this.boxSelectedY < 2)
                  this.boxSelectedY++;
                if (temp != this.boxSelectedY)
                  this.selectBox(this.boxes, this.boxSelectedX, temp, false,);
                this.selectBox(this.boxes, this.boxSelectedX, this.boxSelectedY, true,);
                clearTimeout(voiceTimeOut);
                voiceTimeOut = setTimeout(() => { this.deSelectBox(isAudio) }, 3000);
                break;
              case "left":
                this.arrowIndicator!.innerHTML = " LEFT"
                temp = this.boxSelectedX
                if (this.boxSelectedX > 0)
                  this.boxSelectedX--;
                if (temp != this.boxSelectedX)
                  this.selectBox(this.boxes, temp, this.boxSelectedY, false,);
                this.selectBox(this.boxes, this.boxSelectedX, this.boxSelectedY, true,);
                clearTimeout(voiceTimeOut);
                voiceTimeOut = setTimeout(() => { this.deSelectBox(isAudio) }, 3000);
                break;
              case "right":
                this.arrowIndicator!.innerHTML = " RIGHT"
                temp = this.boxSelectedX
                if (this.boxSelectedX < 2)
                  this.boxSelectedX++;
                if (temp != this.boxSelectedX)
                  this.selectBox(this.boxes, temp, this.boxSelectedY, false,);
                this.selectBox(this.boxes, this.boxSelectedX, this.boxSelectedY, true,);
                clearTimeout(voiceTimeOut);
                voiceTimeOut = setTimeout(() => { this.deSelectBox(isAudio) }, 3000);
                break;
              case "yes"://default
                if (this.canSelectBox(this.boxes[this.boxSelectedY][this.boxSelectedX])) {
                  this.handIndicator!.innerHTML = ""
                  this.arrowIndicator!.innerHTML = this.isUser1 ? " Player1 " : " Player2 " + "Confirming...";
                  clearInterval(this.gameLoop!);
                  this.fillSelectBox(this.boxes, this.boxSelectedX, this.boxSelectedY, this.isUser1);
                  this.boxSelectedNo++;
                  setTimeout(() => {
                    if (!this.didWon(this.boxes, this.boxSelectedNo, this.isUser1)) {
                      this.handDetected = false
                      this.isUser1 = !this.isUser1;
                      if (this.isRobot && this.boxSelectedNo < 9) {
                        this.robotAnalysis(this.boxes, this.isUser1)
                        this.boxSelectedNo++;
                        if (!this.didWon(this.boxes, this.boxSelectedNo, this.isUser1)) {
                          this.isUser1 = !this.isUser1;
                          this.startGame();
                        }
                      } else {
                        this.startGame();
                      }
                    }
                  }, this.gameloopInterval,);
                } else {
                  this.arrowIndicator!.innerHTML = "Box Aldready Selected...";
                }
                break;
            }
          }
        }
        // - result.scores contains the probability scores that correspond to
        //   recognizer.wordLabels().
        // - result.spectrogram contains the spectrogram of the recognized word.
      }, {
        includeSpectrogram: false,
        probabilityThreshold: 0.75
      });

    } else {
      this.gameLoop = setInterval(async () => {
        let a = await this.videoDetector!.estimateHands(this.webCam!)
        if (a[0] != null) {
          this.handIndicator!.innerHTML = this.isUser1 ? " Player1  Hand Detected:" : " Player2  Hand Detected:"
          if (!this.handDetected) {
            this.handDetected = true;
            this.boxSelectedX = 1;
            this.boxSelectedY = 1;
            this.selectBox(this.boxes, this.boxSelectedX, this.boxSelectedY, true,);
          }
          else {
            const position = this.gestureDetector(a, this.boxes)
            let temp = -1;
            switch (position) {
              case "up":
                this.arrowIndicator!.innerHTML = " UP"
                temp = this.boxSelectedY
                if (this.boxSelectedY > 0)
                  this.boxSelectedY--;
                if (temp != this.boxSelectedY)
                  this.selectBox(this.boxes, this.boxSelectedX, temp, false,);
                this.selectBox(this.boxes, this.boxSelectedX, this.boxSelectedY, true,);
                this.confirmBoxSelectionCount = 0;
                break;
              case "down":
                this.arrowIndicator!.innerHTML = " DOWN"
                temp = this.boxSelectedY;
                if (this.boxSelectedY < 2)
                  this.boxSelectedY++;
                if (temp != this.boxSelectedY)
                  this.selectBox(this.boxes, this.boxSelectedX, temp, false,);
                this.selectBox(this.boxes, this.boxSelectedX, this.boxSelectedY, true,);
                this.confirmBoxSelectionCount = 0;
                break;
              case "left":
                this.arrowIndicator!.innerHTML = " LEFT"
                temp = this.boxSelectedX
                if (this.boxSelectedX > 0)
                  this.boxSelectedX--;
                if (temp != this.boxSelectedX)
                  this.selectBox(this.boxes, temp, this.boxSelectedY, false,);
                this.selectBox(this.boxes, this.boxSelectedX, this.boxSelectedY, true,);
                this.confirmBoxSelectionCount = 0;
                break;
              case "right":
                this.arrowIndicator!.innerHTML = " RIGHT"
                temp = this.boxSelectedX
                if (this.boxSelectedX < 2)
                  this.boxSelectedX++;
                if (temp != this.boxSelectedX)
                  this.selectBox(this.boxes, temp, this.boxSelectedY, false,);
                this.selectBox(this.boxes, this.boxSelectedX, this.boxSelectedY, true,);
                this.confirmBoxSelectionCount = 0;
                break;
              default:
                if (this.canSelectBox(this.boxes[this.boxSelectedY][this.boxSelectedX])) {
                  this.handIndicator!.innerHTML = ""
                  this.arrowIndicator!.innerHTML = this.isUser1 ? " Player1 " : " Player2 " + "Confirming...";
                  if (this.confirmBoxSelectionCount < this.confirmingInterval) {
                    this.confirmBoxSelectionCount++;
                    if (this.confirmBoxSelectionCount == this.confirmingInterval) {
                      this.confirmBoxSelectionCount = 0;
                      clearInterval(this.gameLoop!);
                      this.fillSelectBox(this.boxes, this.boxSelectedX, this.boxSelectedY, this.isUser1);
                      this.boxSelectedNo++;
                      setTimeout(() => {
                        if (!this.didWon(this.boxes, this.boxSelectedNo, this.isUser1)) {
                          this.handDetected = false
                          this.isUser1 = !this.isUser1;
                          if (this.isRobot && this.boxSelectedNo < 9) {
                            this.robotAnalysis(this.boxes, this.isUser1)
                            this.boxSelectedNo++;
                            if (!this.didWon(this.boxes, this.boxSelectedNo, this.isUser1)) {
                              this.isUser1 = !this.isUser1;
                              this.startGame();
                            }
                          } else {
                            this.startGame();
                          }
                        }
                      }, this.gameloopInterval,);
                    } else {
                      this.selectBox(this.boxes, this.boxSelectedX, this.boxSelectedY, true, true);
                    }
                  }
                } else {
                  this.arrowIndicator!.innerHTML = "Box Aldready Selected...";
                }
                break;
            }
          }
        }
        else {
          this.deSelectBox(isAudio);
          // this.handIndicator!.innerHTML = " No Hand Detected  "
          // this.arrowIndicator!.innerHTML = ""
          // this.handDetected = false;
          // this.confirmBoxSelectionCount = 0;
          // if (this.currentlySelectedBox != null) {
          //   this.selectBox(this.boxes, this.boxSelectedX, this.boxSelectedY, false,);
          //   this.currentlySelectedBox = null;
          // }
        }
      }, this.gameloopInterval);
    }
  }

  async initialize(initializeAudio: boolean = false) {
    this.boxes = [
      [document.getElementById("box1"), document.getElementById("box2"), document.getElementById("box3"),],
      [document.getElementById("box4"), document.getElementById("box5"), document.getElementById("box6"),],
      [document.getElementById("box7"), document.getElementById("box8"), document.getElementById("box9"),],
    ]
    this.handIndicator = document.getElementById("handIndicator")
    this.arrowIndicator = document.getElementById("arrowIndicator")
    if (initializeAudio) {
      this.audioDetector = speechCommands.create('BROWSER_FFT');
      await this.audioDetector.ensureModelLoaded();
      console.log(this.audioDetector.wordLabels())
    } else {
      console.log("hi")
      const model = handPoseDetection.SupportedModels.MediaPipeHands;
      const detectorConfig: handPoseDetection.MediaPipeHandsMediaPipeModelConfig = {
        runtime: 'mediapipe',
        modelType: 'full',
        solutionPath: "https://cdn.jsdelivr.net/npm/@mediapipe/hands/"
      };
      this.videoDetector = await handPoseDetection.createDetector(model, detectorConfig);
      console.log("DONE")
    }
  }

  async startDetecting(isAudio: boolean = false) {
    this.applyboxBorder()
    if (!isAudio) {
      await this.initiateWebCam()
    }
    this.startGame(isAudio)
  }
  // async detect() {
  //   this.applyboxBorder()
  //   if (this.videoDetector != null) {
  //     await this.initiateWebCam()
  //     this.startGame()
  //   }
  //   else {

  //   }
  // }
}
