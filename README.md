# Tic Tac Toe

  This is a second semester project which is made using Angular version 19.2.13. It is a simple game where one or two users play the game of tic tac toe but the twist is that insted of using mouse or keyboard to play the game, they use their hand gesture to play the game. It uses tensorflow pretrained model Hand Pose Detection model to detect how a user has held their hand based on which the block in the tic tac toe is selected.

## How to play the game

- Copy the `src` folder into an angular project
- Import all packages mentioned in the package.json file
- Run the command ```ng serve``` to run the program.
- Select the mode in which you want to play (Robor or Person)
- The webCam will turn on and its preview is present on the top left side of the project
- Make one of the hand poses given below to play the game
- Initially center box is selected
- The selected box will have green border around it
- To confirm the selected box and mark it hold the hand diagonally for 3s which is indicated by purple border

## Hand Poses (Left or Right)

- Index finger pointing up ( to select Top block from the current selectd box )
- Index finger pointing right ( to select Right block from the current selectd box )
- INdex finger pointing left ( to select Left block from the current selectd box )
- Index finger pointing down ( to select Bottom block from the current selectd box )
- Index finger pointing any diagonal ( To confirm the selected box )
