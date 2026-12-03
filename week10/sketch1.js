let mySound;

function preload(){
    mySound = loadSound('music.mp3');
}

function setup(){
    createCanvas(500, 500);
    
}

function draw(){
    background(200);
    let playBackSpeed = map(mouseX, 0, width, 1 , -3)
    if (mySound.isPlaying()){
        mySound.rate(playBackSpeed)
    }


}

function mousePressed() {
  // playing a sound file on a user gesture is equivalent to `userStartAudio()`
  mySound.play();
}