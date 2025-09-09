var carouselContainers = document.getElementsByClassName("carouselcontainer");
var shapeKeepers = document.getElementsByClassName("p-cont");
var cards = document.getElementsByClassName("carouselcard");
var carouselNexts = document.getElementsByClassName("carousel-next-arrow");
var carouselPrevs = document.getElementsByClassName("carousel-prev-arrow");

var carouselIndex = [];
var hiddenPortion = [];
var margin = 0;

var windowWidth = window.innerWidth;

for(let count = 0; count < carouselNexts.length; count++){
    carouselIndex[count] = 0;
    carouselNexts[count].onclick = function(event){
        slideToNext(count);
    };
    carouselPrevs[count].onclick = function(event){
        slideToLast(count);
    };
    hiddenPortion[count] = carouselContainers[count].clientWidth - shapeKeepers[count].clientWidth;
    console.log(hiddenPortion);
}

function slideToNext(index){
    let card;
    //refactor later
    if(index == 0) card = cards[3]; else card = cards[cards.length - 1];
    if (carouselIndex[index] > (cards.length-1)/2-4)return;
    
    carouselIndex[index]++;
    if (hiddenPortion < 400) margin += -hiddenPortion;
    else margin = -(carouselIndex[index]+1) * card.clientWidth;
    carouselContainers[index].style.marginLeft = margin + "px";
    
    hiddenPortion[index] += margin;
    console.log(hiddenPortion);
}

function slideToLast(index){
    var card;
    //refactor later
    if(index == 0) card = cards[3]; else card = cards[cards.length - 1];
    
    if(carouselIndex[index] < 0) return;
    carouselIndex[index]--;
    margin = -(carouselIndex[index]+1) * card.clientWidth;
    carouselContainers[index].style.marginLeft = margin + "px";
    hiddenPortion[index] += margin;
    console.log("in slidetolast"+ index);
}

window.onresize = function(){
    margin -= windowWidth - window.innerWidth;
}
