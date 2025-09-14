let currsong = new Audio();

let songs;
let currfolder;
function secondsToMinutesSeconds(seconds){
    if(isNaN(seconds) || seconds<0){
        return "00:00"
    }
    const minutes = Math.floor(seconds/60);
    const remainingSeconds = Math.floor(seconds%60);
    const formattedMinutes = String(minutes).padStart(2 , '0');
    const formattedSeconds = String(remainingSeconds).padStart(2 , '0');
    return `${formattedMinutes}:${formattedSeconds}`;
}
async function getSongs(folder){
    currfolder = folder;
    let a = await fetch(`http://127.0.0.1:3000/${folder}/`)
    let response = await a.text();
    let div = document.createElement("div");
    div.innerHTML = response;
    let as = div.getElementsByTagName("a");
    console.log(as)
    songs = [];
    for(let index = 0 ; index<as.length ; index++){
        let element = as[index];
        if(element.href.endsWith(".mp3")){
            songs.push(decodeURIComponent(element.href.split(`/${folder}/`)[1]))
        }
    }

 //show all the songs in the playlist
    let songul = document.querySelector(".songlist").getElementsByTagName("ul")[0];
    songul.innerHTML = "";
    for (const song of songs) {
        songul.innerHTML = songul.innerHTML+` <li>
                        <img class="invert" src="music.svg" alt="music">
                        <div class="info">
                            <div>${song.replaceAll("%20", " ")}</div>
                            <div>Vansh Mittal</div>
                        </div>
                        <div class="playnow">
                        <span>Play Now</span>
                        <img class="invert" src="play.svg" alt="play">
                        </div>
                    </li>`;
    }
    // attach an event listener to each song
    Array.from(document.querySelector(".songlist").getElementsByTagName("li")).forEach(e=>{
        e.addEventListener("click" , element=>{
            playMusic(e.querySelector(".info").firstElementChild.innerHTML.trim())
        })
    })
}
const playMusic = (track , pause=false) => {
    
    currsong.src = `/${currfolder}/` + encodeURIComponent(track);
    if(!pause){
        currsong.play().catch(err => console.error("Playback failed:", err));
        play.src = "pause.svg"
    }
    document.querySelector(".songinfo").innerHTML = track;
    document.querySelector(".songtime").innerHTML = "00 : 00";
}
async function main(){
    
    // get the list of the all song
    await getSongs("/songs/ncs")
    playMusic(songs[0] , true)

   

    // atach an event listener to play and next and previous
    play.addEventListener("click" , element=>{
        if(currsong.paused){
            currsong.play()
            play.src = "pause.svg"
        }
        else{
            currsong.pause()
            play.src = "play.svg"
        }
    })

    // listen for timeupdate event
    currsong.addEventListener("timeupdate" , element=>{
        document.querySelector(".songtime").innerHTML = `${
            secondsToMinutesSeconds(currsong.currentTime)
        } / ${secondsToMinutesSeconds(currsong.duration)}`

        document.querySelector(".circle").style.left = (currsong.currentTime/currsong.duration)*100+"%";
    })
    // add an event listener to seekbar
    document.querySelector(".seekbar").addEventListener("click" , e=>{
        let percent  = (e.offsetX/e.target.getBoundingClientRect().width)*100;
        document.querySelector(".circle").style.left = percent+"%";
        currsong.currentTime = (currsong.duration*percent)/100;
    })

    // add an event listener for hamburger
    document.querySelector(".hamburger").addEventListener("click" , element=>{
        document.querySelector(".left").style.left = "0";
    })

    // add an event listener for close
    document.querySelector(".close").addEventListener("click" , element=>{
        document.querySelector(".left").style.left = "-120%";
    })

    // add an event listener to prev and next
    previous.addEventListener("click" , element=>{
        let index = songs.indexOf(currsong.src.split("/").slice(-1)[0])
        if(index-1>=0){
            playMusic(songs[index-1])
        }
    })

    next.addEventListener("click" , element=>{
        let index = songs.indexOf(currsong.src.split("/").slice(-1)[0])
        if(index+1<songs.length){
            playMusic(songs[index+1])
        }
    })

    // add an event listener to volume 
    document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change" , element=>{
        currsong.volume = parseInt(element.target.value)/100;
    })
}   
 // add an event listener for album
 Array.from(document.getElementsByClassName("card")).forEach(e=>{
    e.addEventListener("click" , async item=>{
        songs = await(getSongs(`songs/${item.currentTarget.dataset.folder}`))
    })
 })

main()