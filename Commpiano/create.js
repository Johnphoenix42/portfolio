let projectsData = [];
let projectData = {}, downloadedSongs = [];
let projectSoundNames = [];
let projectIndex = 0, variantIndex = 0;
let uid;
let purchasedSounds = [];
let userPurchaseInfo = {};

class Commons{
    
    static performanceLevel = Commons.LOW_PERFORMANCE;
    static appState = Commons.NULL_STATE;
    static eventSignalSource = Commons.LIST_SOURCE;
    static recordEditModes = Commons.RECORD_MODE
    static notekeys = [
        {note: 'C', tone: 'do'}, {note:'C#', tone: 'di'}, {note:'D', tone: 're'}, {note:'D#', tone:'ri'},
        {note: 'E', tone: 'mi'}, {note:'F', tone:'fa'}, {note:'F#', tone: 'fe'}, {note:'G', tone: 'so'}, 
        {note:'G#', tone: 'zi'}, {note:'A', tone: 'la'}, {note:'A#', tone:'to'}, {note:'B', tone: 'ti'}
    ];
    
    static keyMaps = {
        C0: 'z', D0: 'x', E0: 'c', F0: 'v', G0: 'b', A0: 'n', B0 : 'm', C1: ',', D1: '.', E1: '/', G2:'d', 
        'G#2':'s', A2: 'a', 'A#2': '`', B2: '1', C3: 'q', 'C#3': '2', D3: 'w', 'D#3:': '3', E3: 'e', F3: 'r', 'F#3': '5', G3: 't', 
        'G#3': '6', A3: 'y', 'A#3': '7', B3: 'u', C4: 'i', 'C#4': '9', D4: 'o', 'D#4': '0', E4: 'p', F4: '[', 'F#4': '=', G4: ']'
    };

    static SoundLibrary = {
        Piano1: function(note) {
            let factor = (note /4000) * 2 + 1, harmonics = [];
            for (let x = 1, i=1; i<= 30; x*=factor, i++){
                let y = .6*(Math.sin(1.5*x)*Math.sin(1.5*x))*Math.exp(-1*x);
                y += .4*(Math.sin(1*x)*Math.sin(1*x))*Math.exp(-1*x);
                y += y*y*y;
                harmonics[i-1] = y;
            }
            let gainCurve = [];
            for (let x = 0; x<100; x++){
                let y = (.075*(Math.sin(1*x)*Math.sin(1*x)))*Math.exp(-.09*x)+.1;
                y += (.05*(Math.sin(1*x)*Math.sin(1*x)))*Math.exp(-.09*x)+.1;
                y += y*y*y*y;
                gainCurve[x] = y* Math.exp(-.09*x);
            }
            let sineTerms = new Float32Array(harmonics);
            let cosineTerms = new Float32Array(harmonics);
            return {real: sineTerms, imaginary: cosineTerms, sustainValue: 6, decayTime: 2, gainCurve: new Float32Array(gainCurve)}
        },
        Drum1: function(note) {
            let factor = (note /4000) * 2 + 1, harmonics = [];
            if (note < 221){
                harmonics = [0.0043322211,0.043322211,0.43322211,0.1322211,0.122211,0.02211,0.0211,0.011,0.01,0, 0,0,0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0,0,0]
            }else
            for (let x = 1, i=1; i<= 30; x*=factor, i++){
                let y = .6*(Math.sin(1.5*x)*Math.sin(1.5*x))*Math.exp(-1*x);
                y += .4*(Math.sin(1*x)*Math.sin(1*x))*Math.exp(-1*x);
                y += y*y*y;
                harmonics[i-1] = y;
            }
            let gainCurve = [];
            for (let x = 0; x<100; x++){
                if (note < 100){
                    let y = 8*x*(Math.sin(10000 * Math.exp(-1*1*x)))/Math.exp(x+0.5);
                    y += y*y*y;
                    gainCurve[x] = y;
                }else if (note < 221){
                    let y = Math.exp(-.15*x)/1.5;
                    gainCurve[x] = y*y*y*y;
                }else{
                    let y = 1*(Math.sin(10 * Math.exp(-0.01*x)))/Math.exp(x);
                    y = y*y*y;
                    gainCurve[x] = y;
                }
            }
            let sineTerms = new Float32Array(harmonics);
            let cosineTerms = new Float32Array(harmonics);
            let soundParam = {real: sineTerms, imaginary: cosineTerms, sustainValue: 6, decayTime: 0, gainCurve: new Float32Array(gainCurve)}
            if (note < 100) soundParam.sustainValue = .6
            else if (note < 221) {soundParam.sustainValue = 2; }
            else if (note < 880) soundParam.sustainValue = .6
            return soundParam
        },
        Violin2: function(note){
            let sineTerms = new Float32Array([0.9200234824271801,0.653702128963338,0.41078473956553346,0.21332403838197908,0.07796834715341038,0.010644503125776722,0.0029586780731186064,0.032769056596569035,0.067,0.081,0.067,0.049,0.020204005894942846,0.0027118663517214496,0.0003996823870956182,0.005,0.0034844325553231724,0.0012144818203042558,0.00003265611244134128,0.00012451862139627786,0.003,0.000010477423670361583]);
            let cosineTerms = new Float32Array([0.9200234824271801,0.653702128963338,0.41078473956553346,0.21332403838197908,0.07796834715341038,0.010644503125776722,0.0029586780731186064,0.032769056596569035,0.067,0.081,0.067,0.049,0.020204005894942846,0.0027118663517214496,0.0003996823870956182,0.005,0.0034844325553231724,0.0012144818203042558,0.00003265611244134128,0.00012451862139627786,0.003,0.000010477423670361583]);
            let gainCurve = [];
            for (let x = 0; x<100; x++){
                let y = Math.min(0.3, Math.max(.0165*Math.pow(x-2, 2)+0.5-Math.exp(-x), 0));
                gainCurve[x] = y;
            }
            return {real: sineTerms, imaginary: cosineTerms, sustainValue: 12, decayTime: 2,  gainCurve: new Float32Array(gainCurve)}
        },
        Trombone: function(note){
            let harmonics = [];
            for (let x = 1, i=1; i<= 30; x*=1.1, i++){
                let y = i * Math.exp(-0.5*i);
                y += y*y*y;
                harmonics[i-1] = y;
            }
            let gainCurve = [];
            for (let x = 0; x<100; x++){
                let y = .4*x * Math.exp(-0.33*x);
                gainCurve[x] = y;
            }
            let sineTerms = new Float32Array(harmonics);
            let cosineTerms = new Float32Array(harmonics);
            return {real: sineTerms, imaginary: cosineTerms, sustainValue: 21, decayTime: 2,  gainCurve: new Float32Array(gainCurve)}
        },
        GuitarSynth1: function(note) {
            let sineTerms = new Float32Array([0.9200234824271801,0.653702128963338,0.41078473956553346,0.21332403838197908,0.07796834715341038,0.010644503125776722,0.0029586780731186064,0.032769056596569035,0.067,0.081,0.067,0.049,0.020204005894942846,0.0027118663517214496,0.0003996823870956182,0.005,0.0034844325553231724,0.0012144818203042558,0.00003265611244134128,0.00012451862139627786,0.003,0.000010477423670361583]);
            let cosineTerms = new Float32Array([0.9200234824271801,0.653702128963338,0.41078473956553346,0.21332403838197908,0.07796834715341038,0.010644503125776722,0.0029586780731186064,0.032769056596569035,0.067,0.081,0.067,0.049,0.020204005894942846,0.0027118663517214496,0.0003996823870956182,0.005,0.0034844325553231724,0.0012144818203042558,0.00003265611244134128,0.00012451862139627786,0.003,0.000010477423670361583]);
            let gainCurve = [];
            for (let x = 0; x<100; x++){
                let y = (.075*(Math.sin(1*x+.3)*Math.sin(1*x+.3)))*Math.exp(-.09*x)+.15;
                y += (.05*(Math.sin(1*x+.3)*Math.sin(1*x+.3)))*Math.exp(-.09*x)+.1;
                y += y*y*y*y;
                gainCurve[x] = y* Math.exp(-.09*x);
            }
            return {real: sineTerms, imaginary: cosineTerms, sustainValue: 6, decayTime: 2, gainCurve: new Float32Array(gainCurve)}
        },
        Percussion1: function(note){
            let sineTerms = new Float32Array([1, .5]);
            let cosineTerms = new Float32Array([1, .5]);
            
            let gainCurve = [];
            for (let x = 0; x<100; x++){
                let y = Math.pow(Math.sin(2000*Math.exp(-1.5*x)*x), 2)
                gainCurve[x] = y+ (y*y*y);
            }
            return {real: sineTerms, imaginary: cosineTerms, sustainValue: 0.3, decayTime: 0.5, gainCurve: new Float32Array(gainCurve)}
        },
        Violin1: function(note){
            let sineTerms = new Float32Array([0.9200234824271801,0.653702128963338,0.41078473956553346,0.21332403838197908,0.07796834715341038,0.010644503125776722,0.0029586780731186064,0.032769056596569035,0.067,0.081,0.067,0.049,0.020204005894942846,0.0027118663517214496,0.0003996823870956182,0.005,0.0034844325553231724,0.0012144818203042558,0.00003265611244134128,0.00012451862139627786,0.003,0.000010477423670361583]);
            let cosineTerms = new Float32Array([0.9200234824271801,0.653702128963338,0.41078473956553346,0.21332403838197908,0.07796834715341038,0.010644503125776722,0.0029586780731186064,0.032769056596569035,0.067,0.081,0.067,0.049,0.020204005894942846,0.0027118663517214496,0.0003996823870956182,0.005,0.0034844325553231724,0.0012144818203042558,0.00003265611244134128,0.00012451862139627786,0.003,0.000010477423670361583]);
            let gainCurve = [];
            for (let x = 0; x<100; x++){
                let y = .4*(Math.sin(1*x)*Math.sin(1*x))*Math.exp(-0.09*x);
                y += .6*(Math.sin(1*x)*Math.sin(1*x))*Math.exp(-.09*x);
                y += y*y*y;
                gainCurve[x] = y
            }
            return {
                real: sineTerms, imaginary: cosineTerms, sustainValue: 6, decayTime: 2,  gainCurve: new Float32Array(gainCurve),
            }
        },
        Saxophone: function(note){
            let sineTerms = new Float32Array([0.005028482958876228,0.050284829588762285,0.002848295887622833,0.028482958876228332,0.08482958876228333,0.04829588762283325,0.08295887622833252,0.029588762283325194,0.09588762283325196,0.05887622833251953]);
            let cosineTerms = new Float32Array([0.005028482958876228,0.050284829588762285,0.002848295887622833,0.028482958876228332,0.08482958876228333,0.04829588762283325,0.08295887622833252,0.029588762283325194,0.09588762283325196,0.05887622833251953]);
            let gainCurve = [];
            for (let x = 0; x<100; x++){
                let y = .3*(Math.sin(x+.2)*Math.sin(x+.2))*Math.exp(-0.09*x + .2);
                y += .2*(Math.sin(x+.2)*Math.sin(x+.2))*Math.exp(-.09*x + .2);
                y += y*y*y;
                gainCurve[x] = y
            }
            return {
                real: sineTerms, imaginary: cosineTerms, sustainValue: 6, decayTime: 2,  gainCurve: new Float32Array(gainCurve),
            }
        },
        Flute: function(note){
            let sineTerms = new Float32Array([1, .61, .1, .24, .11, .09, 0, .02, 0, 0, .1]);
            let cosineTerms = new Float32Array([1, .61, .1, .24, .11, .09, 0, .02, 0, 0, .1]);
            let gainCurve = [0];
            for (let x = 1; x<98; x++){
                let y = .4*x * Math.exp(-0.33*x);
                gainCurve[x] = 0.2;
            }
            gainCurve[99] = 0.1; gainCurve[100] = 0;
            return {
                real: sineTerms, imaginary: cosineTerms, sustainValue: 6, decayTime: 2,  gainCurve: new Float32Array(gainCurve),
            }
        }
    }
    static DEFAULT_SOUND = 'Piano1';
    
    constructor(){
        const _ = this;
        this.onMobileScreen = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        this.modalWindow = this.elem("modal-window");
        this.loadingScreenDiv = this.elem('loadingScreen');
        this.navTriangleDropDown = document.querySelector('#menu_user');
        this.searchbar = this.elem('search');
        this.userTyping = false;
        this.menu_help = this.elem("menu_help");
        this.openSoundLibraryHandle = this.elem('open_sound_library_handle');
        this.timingBox = this.elem('timing-type');
        this.open2DButton = this.elem("open2dButton");
        this.keyLabels = this.elem("keyLabels");
        this.twoDContainer = this.elem("twoDContainer");
        this.tableTrianglePointer = document.querySelector('tr#keyTimeRow svg');
        this.toggleableShown = false;
        this.metroIndicator = this.elem('metro-indicator');
        this.sidePanelOpened = false;
        this.sidePanel = this.elem("side-panel");
        this.emphasizedElements = document.querySelectorAll('.emphasized-element');
        
        Commons.performanceLevel = Commons.HIGH_PERFORMANCE;
        Commons.appState = Commons.NULL_STATE;
        Commons.eventSignalSource = Commons.LIST_SOURCE;
        Commons.recordEditModes = Commons.RECORD_MODE;
        this.recordSongData = {Piano1: {left: [], right: []}};
        this.computerOscillators = {};
        this.playbackOffset = 0;
        this.rhsOctave = 2;
        this.lhsOctave = 1;
        this.tempOctave = this.rhsOctave;
        this.firstTime = false;
        this.audioCtx = new (window.AudioContext || window.webkitAudioContext);
        this.computerToneTimeStamps = [];
        this.lastSkipNo = 0;
        this.beatNumber = 0;
        this.initialBeatNo = this.beatNumber;
        this.tIntvCount = 0;
        this.bps = 3;
        this.dynamicBps = [];
        this.dTime = 0;
        this.compositionLevel = 8;
        this.computerStartedSinging =  false;
        this.sound = true;
        this.activeSoundName = Commons.DEFAULT_SOUND;
        
        this.tutorialInfo = {
            eventSignalSource: Commons.LIST_SOURCE,
            listeningForNotes: false,
            notePressing: {count: 0, limit: 5}
        }
        this.playInfo = {
            currentlyPlaying: "major-chord",
            idListInfo: [/*"major-chord", showMajorChord*/],
            bps: _.bps,
            delay: _.beatNumber,
            searchTime: function (array, time){
                let min = 0, max = array.length - 1, index = Math.ceil((max + min)/2);
                while(true){
                    if (time == array[index])
                        return index;
                    else if (time < array[index])
                        max = index;
                    else min = index;
                    index = Math.ceil((max + min)/2);
                    //index will be equal to max when the time argument is an element of the array;
                    if (index == max)
                        return index - 1;
                }
            }
        };
        
        this.guideInfo = {
            title: 'Tour Guide',
            message: 'Tour',
            content: ['Continue', 'Finish'],
            triggerNext: [()=>{this.resetModalElements()}, ()=>{this.resetModalElements()}],
            revertToPrevGuide: ()=>{
                console.log(this.guideInfo.message);
                this.triggerGuideModal(
                    {title: this.guideInfo.title, message: this.guideInfo.message}, 
                    {content: this.guideInfo.content, triggerNext: this.guideInfo.triggerNext}
                );
            }
        }
        
        this.recordOption = {
            listeningForManualInsertion: false,
            listeningForSweepFreq: false,
            currentHand : 0,
            fingerIndex : 0,
            timeKeyFrame: 0,
            selectedTime: 0,
            selectedDataCell: 0,
            selectedIntervalIndex: 0,
            isIntervalRelative: false,
            songDataIndex: 0,
            metronome: {
                osc: null,
                bpm: 60,
                beat: 4,
                //pauseIndex: 0,
                metronomeData: {
                    i: [],
                    n: []
                },
                fillMetronomeWithData: function(totalBeats){
                    for(let i = 0; i < totalBeats; i++){
                        this.metronomeData.i[i] = i * 60/this.bpm;
                        this.metronomeData.n[i] = 321;
                        if (i % this.beat == 0)
                            this.metronomeData.n[i] = 642;
                    }
                }
            },
            snapValPrecisionInterval: 1,
            intervalArray: [],
            fingerDataIndexes: [[0,0,0,0,0],[0,0,0,0,0]],
            filledFingerCellIndexes: [[0,0,0,0,0],[0,0,0,0,0]],
            isRecording: false
        };
        
        this.setup = null; // : function
        this.dispose = null; // : function
        this.constrainCam = null; // : function
        this.unconstrainCam = null; // : function
        this.startComputerTone = null; // : function
        this.stopComputerTone = null; // : function
        this.playTone = null; // : function
        this.stopTone = null;

        this.cart = [];
        this.soundFunction = null;

    }
    
    initOnLoad(){
        this.modalWindow.addEventListener('click', e=>{
            this.resetModalElements();
        })
        this.menu_help.addEventListener('click', (ev)=>{
            const _ = this
            let keyMapString = _.createKeyMapTable();
            _.triggerGuideModal({title: "Help", message: keyMapString}, 
                {
                    content: ['Continue', 'Take a tour'],
                    triggerNext: [
                        ()=>{_.resetModalElements();},
                        ()=>{
                            window.localStorage.setItem('showTour', 'yes');
                            _.firstTime = true;
                            _.tutorialInfo.listeningForNotes = false;
                            _.tutorialInfo.notePressing.count = 0;
                            _.triggerGuideModal({message: 'Good, let\'s get started. To open the 2D keyboard view, click on the 2D button below your 3D piano.'+
                            ' It can also be opened by switching to learn mode, though by doing that, you would be getting rid of the recording panel. '+
                            'The 2D button is the blinking green outlined button by the right side of your screen'}, {content: ['Continue', 'Finish'],
                                triggerNext: [
                                    () => {
                                        //outlineElem(_.open2DButton);
                                        Commons.addClassTo([_.open2DButton], '.emphasized-element')
                                        _.resetModalElements();
                                    },
                                    () => {
                                        window.localStorage.setItem('showTour', 'no');
                                        _.firstTime = false;
                                        _.resetModalElements();
                                    }
                                ]
                            });
                        }
                    ]
                }
            );
            _.hideToggleableIfShown();
        });

        this.openSoundLibraryHandle.onclick = e=>{
            const _ = this
            
            _.triggerGuideModal({title: 'Sound Library <i>Experimental</i>', message: '<div id="sound-library-list-container"> <ul class="tab"></ul> </div>'}, 
            {content: ['Cancel', 'Confirm'], triggerNext: [
                    () => {
                        _.resetModalElements();
                    },
                    () => {
                        for (let [key, val] of Object.entries(_.recordSongData)){
                            projectData.projectSoundNames = projectSoundNames
                            projectData.variants[variantListing.activeVariantIndex].variant.songData[key] = val
                            projectData.variants[variantListing.activeVariantIndex].variant.playDuration = _.dTime || 0
                        }
                        variantListing.soundListContainer.innerHTML = ''
                        variantListing.populateProjectSoundUi(Commons.SoundLibrary)
                        _.resetModalElements();
                    }
                ]
            });
        }
        this.elem('menu_hover').parentElement.addEventListener('mouseenter', e=>{
            this.elem('timing-sub').style.display = 'inline'
            this.elem('timing-sub').style.left = e.clientX+'px'
            this.elem('timing-sub').style.top = e.clientY+'px'
        }, false)
        this.elem('menu_hover').addEventListener('mouseleave', e=>{
            this.elem('timing-sub').style.display = 'none'
        })
        document.querySelectorAll('input').forEach(input=> {
            input.addEventListener('focus', e=> {
                this.userTyping = true
            })
            input.addEventListener('blur', e=> {
                this.userTyping = false
            })
        })
        document.querySelector('#downloadDialog > #closeModal').addEventListener('click', e=> {
            this.elem('downloadDialog').style.display = 'none'
            this.elem('paymentDialog').style.display = 'none'
        })
        document.querySelector('#paymentDialog > #closeModal').addEventListener('click', e=> {
            this.elem('downloadDialog').style.display = 'none'
            this.elem('paymentDialog').style.display = 'none'
        })
        this.elem('demo').onclick = e => {
            let demoSubNavigationBox = this.elem('demoSubNavigationBox')
            this.showBox(demoSubNavigationBox, event,
                ()=>{demoSubNavigationBox.style.left = '';
                    demoSubNavigationBox.style.right = "0";
                    demoSubNavigationBox.style.boxShadow = "0 12px 12px #444";
                    demoSubNavigationBox.style.animation = "stretchvertical 0.3s";
                    demoSubNavigationBox.style.transformOrigin = "top center"},
                ()=>{demoSubNavigationBox.style.animation = "compressvertical 0.3s";}
            );
        }
        this.elem('deletealldemo').onclick = e => {this.executeDemo()}
        this.elem('deleteonedemo').onclick = e => {this.executeDemo('deletecolumn')}
    }
    
    elem(id){
        return document.getElementById(id);
    }

    createComputerOscs(number, left){
        let compOscs = [];
        for (let i = 0; i< number; i++){
            let audioCtx = this.audioCtx;
            compOscs.push({
                "osc1": audioCtx.createOscillator(),
                "gain": audioCtx.createGain(),
                "delay": audioCtx.createDelay(5.0)
            });
        }
        return compOscs;
    }
    
    static binarySearch(array, target, radius=0.04){
        let startIndex = 0;
        let endIndex = array.length;
    
        if(target > array[endIndex] + radius ){return {index: endIndex+1, found: false};}
        else if (target <= array[startIndex] - radius){return {index: startIndex, found: false};}
        while(true){
            let middleIndex = Math.floor((startIndex + endIndex)/2);
            if(inRange(target, array[middleIndex], radius)){
                return {index: middleIndex+1, found: true};
            }
    
            if(array[middleIndex] && target > array[middleIndex]){
                if(startIndex == middleIndex){
                    return {index: endIndex, found: false};}
                startIndex = middleIndex;
            }else if(array[middleIndex] && target < array[middleIndex]){
                if(startIndex == middleIndex){return {index: startIndex, found: false};}
                endIndex = middleIndex;
            }else if(!array[middleIndex]){
                if(array[middleIndex] === 0)return {index: endIndex, found: false};
                return {index: 0, found: false};
            }
        }
        function inRange(testTime, subjectTime, radius){
            return (testTime > subjectTime - radius && testTime < subjectTime + radius);
        }
    }
    
    static lastToFinish(songData){
        let last = 0;
        Object.values(songData).forEach(val1 =>{
            val1.forEach(val2 => {last = Math.max(last, val2.i[val2.i.length - 1]);});
        });
        return last;
    }

    triggerGuideModal({title='Tour Guide', message='Tour'}, opt, storeInfo=true){
        this.modalWindow.style.display = "block";
        let guideBox = document.querySelector('#modal-guide-content');
        guideBox.style.opacity = '0';
        guideBox.style.display = 'block';
        guideBox.querySelector('h3.modal-heading').innerHTML = title;
        guideBox.querySelector('p.modal-text').innerHTML = message;
        let choicesButton = guideBox.querySelectorAll('button.choice');
        setTimeout(() => {
            guideBox.style.opacity = '1';
        
            Array.prototype.forEach.call(choicesButton, val => {val.style.display = 'inline'});
            if(opt.content){
                Array.prototype.forEach.call(choicesButton, (val, i)=>{
                    if(opt.content && opt.content[i]){
                         val.innerHTML = opt.content[i];
                         if(opt.triggerNext && opt.triggerNext[i]){
                             val.onclick = opt.triggerNext[i];
                         }
                    }else{
                        val.style.display = 'none';
                    }
                });
            }
        }, 300);
        if (storeInfo){
            this.guideInfo.title = title;
            this.guideInfo.message = message;
            this.guideInfo.content = opt.content;
            this.guideInfo.triggerNext = opt.triggerNext;
        }
    }
    
    hideToggleableIfShown(){
        let toggleables = document.querySelectorAll('.toggleable');
        if(this.toggleableShown){ 
            for(let t of toggleables){
                t.style.animation = 'toggleableScaleout 0.3s';
                t.style.webkitAnimation = "toggleableScaleout 0.3s";
                setTimeout(() => {
                    t.style.display = "none";
                }, 300);
            }
            this.toggleableShown = false;
        }
    }
    
    showBox(box, event, callback1, callback2){
        let x = 0, y = 0;
        if(event){
            x = event.clientX;
            y = event.clientY;
        }
        if (!this.toggleableShown){
            box.style.display = "block";
            box.style.animation = "toggleableScalein 0.3s";
            box.style.webkitAnimation = "toggleableScalein 0.3s";
            box.style.maxWidth = 2*window.innerWidth/3 + 'px';
            let transformOrigin = [];
            if (x + 10 > window.innerWidth/2) {
                box.style.left = (x- 10- box.offsetWidth) + 'px';
                box.style.zIndex = '1';
                transformOrigin[1] = 'right'
            } else {
                box.style.left = x + 10 + 'px';
                transformOrigin[1] = 'left'
            }
            let top = 50;
            box.style.maxHeight = window.innerHeight - y + top+50  + 'px';
            if (y > window.innerHeight/2) {
                box.style.bottom = window.innerHeight - y + 'px';
                transformOrigin[0] = 'bottom'
            } else {
                top = y+10 < 40 ? 40 : y+10;
                box.style.top = top + 'px';
                transformOrigin[0] = 'top'
            }
            box.style.transformOrigin = transformOrigin.join(' ')
            if(callback1) callback1({x: x, y: y});
            this.toggleableShown = true;
        }else{
            this.hideToggleableIfShown()
            if(callback2) callback2();
        }
    }
    
    showQuickFeedback(){
        let now = Date.now();
        let feedback = this.elem("quick_feedback");
        feedback.style.display = "flex";
        feedback.style.visibility = "visible";
        feedback.style.right = "0px";
        //firebase.analytics().logEvent('ratings_shown');
        feedback.querySelector("button:nth-child(1)").onclick = ()=>{
            feedback.style.right = "-350px";
            setTimeout(()=>{
                feedback.style.display = "none";
            }, 300);
        }
        feedback.querySelector("button:nth-child(2)").onclick = ()=>{
            let rating = feedback.querySelector('input[name="rating"]:checked').value;
            let xhr = new XMLHttpRequest();
            xhr.open('POST', '/averagerating');
            xhr.setRequestHeader('Content-type', 'application/json; charset=utf-8');
            xhr.send(JSON.stringify({quickfeedbackid: now, value: rating, text: feedback.querySelector('textarea').value, browser: Commons.getBrowser()}));
            if(feedback.querySelector('textarea').value.length) window.localStorage.setItem('quick_feedback_id', now);
            feedback.style.right = "-350px";
            setTimeout(()=>{
                feedback.style.display = "none";
                //localStorage.setItem('userHasRated', true);
            }, 300);
        }
    }
    
    handleUserHasRated(){
        setTimeout(()=>{
            if (!localStorage.getItem('userHasRated')) this.showQuickFeedback()
            else this.initiateFeedbackResponse();
        }, 210000);
    }
    
    static getBrowser(){
        let userAgent = window.navigator.userAgent;
        let split = userAgent.split(') ');
        let browserDetails = split[split.length-1].split(' ');
        let result = {browser: {}};
        browserDetails.forEach(v=> {
            let s = v.split('/');
            result.browser[s[0]] = s[1];
        });
        return result;
    }
    
    initiateFeedbackResponse(){
        let id = window.localStorage.getItem('quick_feedback_id');
        if(id){
            let xhr = new XMLHttpRequest();
            xhr.open("GET", "/averagerating.json");
            xhr.responseType = "json";
            xhr.onload = function (){
                let data = xhr.response;
                console.log(xhr.response)
                let entry = data.ratings.find(elem => elem.id == id);
                if(entry.response) {
                    this.triggerGuideModal({title: 'Feedback Response', message: entry.response}, {
                        content: ['Okay'],
                        triggerNext:[()=>{this.resetModalElements(); window.localStorage.removeItem('quick_feedback_id')}]
                    })
                }
            }
            xhr.onerror = err => console.log('Error occured on loading yur feedback')
            xhr.send();
        }
        return id
    }
    
    createKeyMapTable(){
        let tableString = '<table> <thead><tr><td>What it\'s for</td><td>key</td></tr></thead> <tbody>';
        let entries = Object.entries(Commons.keyMaps);
        for (let [key, value] of entries) {
            tableString += '<tr><td>' + key + '</td><td>' + value + '</td></tr>';
        }
        tableString += '<tr><td>move an octave down</td><td>left arrow key</td></tr>' + 
        '<tr><td>move an octave up</td><td>Right arrow key</td></tr>' +
        '</tbody></table>';
        return tableString;
    }
    
    showWelcomingMessage(){
        const_ = this;
        if(_.firstTime){
            _.triggerGuideModal({message: 'Welcome to the Commpiano virtual piano platform. Would you like a guided tour to get you familiar with the platform? '+
            '(you can finish whenever you want)'}, {content: ['Yes', 'No'], 
                triggerNext: [
                    () => {
                        _.triggerGuideModal({message: 'Good, let\'s get started. To open the 2D keyboard view, click on the 2D button below your 3D piano.'+
                        'The 2D button is the blinking green outlined button by the right side of your screen'}, {content: ['Continue', 'Finish'],
                            triggerNext: [
                                () => {
                                    Commons.addClassTo([_.open2DButton], '.emphasized-element')
                                    _.resetModalElements();
                                },
                                () => {
                                    window.localStorage.setItem('showTour', 'no');
                                    _.firstTime = false;
                                    _.resetModalElements();
                                }
                            ]
                        });
                    },
                    () => {
                        _.firstTime = false;
                        window.localStorage.setItem('showTour', 'no');
                        _.resetModalElements();
                        let element = document.querySelector('.emphasized-element');
                        if (element) element.classList.remove('emphasized-element');
                    }
                ]
            });
        }
        
        if(_.onMobileScreen){
            let logoSvg = document.querySelector("header>a>svg");
            logoSvg.setAttribute("viewBox", "0 0 110 100");
            setTimeout(
                ()=>{ if(_.modalWindow.style.display === 'block'){
                    _.triggerGuideModal({message: 'Mobile web version is okay, but PC web version is better. Access this site on your PC and you will find '+
                    'a better UI design, easier recording, computer keypad integration. So, <b>switch now!</b>'},
                        {
                            content: ['I will'],
                            triggerNext: [()=>{
                                _.resetModalElements();
                            }]
                        },
                    false)
                }}, 
            85000);
        }
    }
    
    static addClassTo(elems, selector){
        let list = selector.split('.');
        let classList = list[list.length - 1];
        document.querySelectorAll(selector).forEach(element => {
            element.classList.remove(classList);
        });
        elems.forEach(val=>{
            if(val) val.classList.add(classList);
        });
    }
    
    resetModalElements(){
        const guideBox = document.querySelector('#modal-guide-content');
        guideBox.style.opacity = 0;
        setTimeout(() => {
            this.modalWindow.style.display = "none";
            guideBox.style.display = "none";
        }, 300);
    }
    
    static selectElementFrom(tabObject, tabToSelect){
        for (let i = 0; i< tabObject.length; i+=2){
            tabObject[i+1].style.display = 'none';
            tabObject[i+1].style.opacity = '0';
            tabObject[i].classList.remove('selected');
        }

        tabToSelect[0].classList.add('selected');
        tabToSelect[1].style.display = 'block';
        tabToSelect[1].style.transitionDuration = '.3s';
        tabToSelect[1].style.opacity = '1';
    }

    static selectElementFro(tabToSelect){
        let rootishParent = tabToSelect.tabElement.parentElement.parentElement
        let lastSelectedTab = rootishParent.querySelector('.selected')
        lastSelectedTab.classList.remove('selected');
        tabToSelect.tabElement.classList.add('selected');
        let listContainers = rootishParent.querySelectorAll('.list-container')
        for(let i = 0; i < listContainers.length; i++){
            listContainers[i].style.display = 'none';
            listContainers[i].style.opacity = '0';
        }
        tabToSelect.container.style.display = 'block';
        tabToSelect.container.style.transitionDuration = '.3s';
        tabToSelect.container.style.opacity = '1';
    }

    optimizeForLowPerfDevice (graphicElements){
        if(this.elem('modal-guide-content')){
            this.triggerGuideModal({title:'Performance Alert', message:'This app runs quite slow on your device. To speed things up, '+
            'we have made a few performance adjustments. If don\'t want any adjustment, select no adjustment'},{
                content: ['No Adjustment', 'Ok'],
                triggerNext:[
                    ()=>{
                        this.resetModalElements();
                        this.firstTime = false
                    },
                    ()=>{
                        graphicElements.forEach(element => {
                            if (element) pianoVisuals.scene.removeMesh(element)
                        })
                        this.resetModalElements();
                        if(this.firstTime) Commons.addClassTo([this.elem("freeze3d")], '.emphasized-element')
                    }
                ]
            }, false);
        }
    }

    executeDemo(title='deleteall'){
        const _ = thiss
        let modal = document.createElement('div')
        modal.style.background = '#777';
        modal.style.position = 'fixed'
        modal.style.width = '100%'
        modal.style.height = '100%'
        modal.style.mixBlendMode = 'multiply'
        this.elem('primary_content').appendChild(modal)
        let blendDiv = document.createElement('div')
        blendDiv.style.backgroundColor = 'white'
        blendDiv.style.position = 'absolute'
        modal.appendChild(blendDiv)
        sessionStorage.setItem('recordSongData', JSON.stringify(this.recordSongData))
        sessionStorage.setItem('activeSoundName', this.activeSoundName)
        if(title === 'deleteall'){
            moveHole(_.tableTrianglePointer.parentElement)
            Commons.addClassTo([_.tableTrianglePointer.parentElement], '.emphasized-element')
            setTimeout(()=>{
                _.tableTrianglePointer.parentElement.click()
                moveHole(_.timingBox)
                Commons.addClassTo([_.timingBox.querySelector('#delete_all')], '.emphasized-element')
                setTimeout(()=>{
                    _.timingBox.querySelector('#delete_all').click()
                    setTimeout(()=>{exitDemo()}, 3000)
                }, 3000)
            }, 3000)
        }else if (title === 'deletecolumn'){
            _.recordSongData[_.activeSoundName] = Commons.DEFAULT_PROJECT_DATA.variants[0].variant.songData.Piano1;
            record.buildTableFromSongData(_.recordSongData[_.activeSoundName])
            moveHole(record.keyTimeRow.children[3])
            Commons.addClassTo([record.keyTimeRow.children[3]], '.emphasized-element')
            setTimeout(()=>{
                record.keyTimeRow.children[3].parentElement.click()
                moveHole(_.tableTrianglePointer.parentElement)
                Commons.addClassTo([_.tableTrianglePointer.parentElement], '.emphasized-element')
                setTimeout(()=>{
                    _.tableTrianglePointer.parentElement.click()
                    moveHole(_.timingBox.querySelector('#delete_one'))
                    Commons.addClassTo([_.timingBox.querySelector('#delete_one')], '.emphasized-element')
                    setTimeout(()=>{
                        _.timingBox.querySelector('#delete_one').click()
                        setTimeout(()=>{exitDemo()}, 3000)
                    }, 4000)
                }, 4000)
            }, 4000)
        }
        function exitDemo(){
            _.elem('primary_content').removeChild(modal)
            _.recordSongData = JSON.parse(sessionStorage.getItem('recordSongData'))
            _.activeSoundName = sessionStorage.getItem('activeSoundName')
            record.buildTableFromSongData(_.recordSongData[_.activeSoundName])
            _.hideToggleableIfShown()
        }
        function moveHole(stencil){
            let modalRect = modal.getBoundingClientRect()
            let stencilRect = stencil.getBoundingClientRect()
            blendDiv.style.left = (stencilRect.left - modalRect.left)+ 'px'
            blendDiv.style.top = (stencilRect.top - modalRect.top)+ 'px'
            blendDiv.style.width = stencilRect.width+ 'px'
            blendDiv.style.height = stencilRect.height+ 'px'
        }
    }
    
    static set keyMaps(map) {
        Commons.keyMaps = map;
    }
    
// This notekeys is never used but it can easily be used to spice things up in the future like displayig the tonic solfa as the song changes or as the user plays.
    static set notekeys(keys) {
        Commons.notekeys = keys
    }
    
    static set performanceLevel(level) {
        this.performanceLevel = level;
    }
    
    static get LOW_PERFORMANCE() { return 0; }
    static get NORMAL_PERFORMANCE() { return 1; }
    static get HIGH_PERFORMANCE() { return 2; }
    
    static get NULL_STATE() { return 0; }
    static get PLAYING_STATE() { return 1; }
    static get RECORDING_STATE() { return 2; }
    
    static get LIST_SOURCE() { return 0; }
    static get PLAY_CONTROL_SOURCE() { return 1; }
    static get RECORD_SOURCE() { return 2; }

    static get RECORD_MODE(){ return 0 }
    static get BPS_MODE(){ return 1 }
    static get SUSTAIN_MODE(){ return 2}
    static get VOLUME_MODE(){ return 3}
    
    static get DEFAULT_PROJECT_DATA() {
        return {
            projectName: "Project 1", 
            projectSettings: {metronome_bps: 4, visibility: "private", generalVolume: 1},
            variants: [
                {
                    name: "Variant 1", metronome: {bpm: 60, beat: 4}, variant: {
                        segment: [{start: 1, end: 2, shown: true}, {start: 2, end: 4, shown: true}],
                        songData: {
                            Piano1: {
                                left: [{i: [1, 4], n: [440, 440], k: [-15, -15]}],
                                right: [{i: [2, 3], n: [880, 880], k: [9, 9]}]
                            }
                        }
                    }
                },
                {
                    name: "Variant 2", metronome: {bpm: 60, beat: 4}, variant: {
                        segment: [{start: 0, end: 2, shown: true}, {start: 2, end: 4, shown: true}],
                        songData: {
                            Piano1: {
                                left: [{i: [1, 4], n: [440, 440], k: [-15, -15]}],
                                right: [{i: [2, 3], n: [880, 880], k: [9, 9]}]
                            }
                        }
                    }
                }
            ],
            projectSoundNames: ['Piano1']
        }
    }
}


class VariantListing {
    
    record = null;
    #switchison;
    static eyeSlashIcon = '<svg viewBox="0 0 640 512" width="1rem" height="1rem"><path fill="#999" d="M634 471L36 3.51A16 16 0 0 0 13.51 6l-10 12.49A16 16 0 0 0 6 41l598 467.49a16 16 0 0 0 22.49-2.49l10-12.49A16 16 0 0 0 634 471z'+
    'M296.79 146.47l134.79 105.38C429.36 191.91 380.48 144 320 144a112.26 112.26 0 0 0-23.21 2.47z'+
    'm46.42 219.07L208.42 260.16C210.65 320.09 259.53 368 320 368a113 113 0 0 0 23.21-2.46z'+
    'M320 112c98.65 0 189.09 55 237.93 144a285.53 285.53 0 0 1-44 60.2l37.74 29.5a333.7 333.7 0 0 0 52.9-75.11 32.35 32.35 0 0 0 0-29.19C550.29 135.59 442.93 64 320 64c-36.7 0-71.71 7-104.63 18.81l46.41 36.29c18.94-4.3 38.34-7.1 58.22-7.1z'+
    'm0 288c-98.65 0-189.08-55-237.93-144a285.47 285.47 0 0 1 44.05-60.19l-37.74-29.5a333.6 333.6 0 0 0-52.89 75.1 32.35 32.35 0 0 0 0 29.19C89.72 376.41 197.08 448 320 448c36.7 0 71.71-7.05 104.63-18.81l-46.41-36.28C359.28 397.2 339.89 400 320 400z"/></svg>';
    static eyeIcon = '<svg viewBox="0 0 576 512" width="1rem" height="1rem">'+
    '<path d="M288 144a110.94 110.94 0 0 0-31.24 5 55.4 55.4 0 0 1 7.24 27 56 56 0 0 1-56 56 55.4 55.4 0 0 1-27-7.24A111.71 111.71 0 1 0 288 144z'+
    'm284.52 97.4C518.29 135.59 410.93 64 288 64S57.68 135.64 3.48 241.41a32.35 32.35 0 0 0 0 29.19C57.71 376.41 165.07 448 288 448s230.32-71.64 284.52-177.41a32.35 32.35 0 0 0 0-29.19z'+
    'M288 400c-98.65 0-189.09-55-237.93-144C98.91 167 189.34 112 288 112s189.09 55 237.93 144C477.1 345 386.66 400 288 400z" fill="#9f2"/></svg>'
    static segmentEqualDivide = '<svg height="1rem" width="1rem" viewBox="0 0 209 209"><path d="M201.5,112c4.143,0,7.5-3.357,7.5-7.5s-3.357-7.5-7.5-7.5H184V43.333h17.5'+
        'c4.143,0,7.5-3.357,7.5-7.5s-3.357-7.5-7.5-7.5  H184V7.5c0-4.143-3.357-7.5-7.5-7.5S169,3.357,169,7.5v20.833h-53.666V7.5c0-4.143-3.357-7.5-7.5-7.5s-7.5,3.357-7.5,7.5v20.833  H46.667V7.5c0-4.143-3.357-7.5-7.5-7.5'+
        's-7.5,3.357-7.5,7.5v20.833H7.5c-4.143,0-7.5,3.357-7.5,7.5s3.357,7.5,7.5,7.5h24.167V97H7.5  c-4.143,0-7.5,3.357-7.5,7.5s3.357,7.5,7.5,7.5h24.167v53.666H7.5c-4.143,0-7.5,3.357-7.5,7.5s3.357,7.5,7.5,7.5'+
        'h24.167V201.5  c0,4.143,3.357,7.5,7.5,7.5s7.5-3.357,7.5-7.5v-20.834h53.667V201.5c0,4.143,3.357,7.5,7.5,7.5s7.5-3.357,7.5-7.5v-20.834H169V201.5  c0,4.143,3.357,7.5,7.5,7.5s7.5-3.357,7.5-7.5v-20.834h17.5'+
        'c4.143,0,7.5-3.357,7.5-7.5s-3.357-7.5-7.5-7.5H184V112H201.5z   M169,43.333V97h-53.666V43.333H169z M46.667,43.333h53.667V97H46.667V43.333z M46.667,165.666V112h53.667v53.666H46.667z'+
        'M169,165.666h-53.666V112H169V165.666z"/></svg>'

    constructor(commons, variants, record){
        this.commons = commons;
        this.variantsData = variants;
        this.menu_button_svg = commons.elem("menu_button_svg");
        this.showMetronomeHandle = this.commons.elem('show_metronome_handle');
        this.variantTabElement = this.commons.elem("variant-tab-element");
        this.soundTabElement = this.commons.elem("sound-tab-element");
        this.variantListContainer = this.commons.elem("variant-list-container");
        this.soundListContainer = this.commons.elem("sound-list-container");
        this.saveButton = this.commons.elem('save')
        
        this.record = record;
        this.activeVariantIndex = 0;
        this.#switchison = true;
        this.populateVariantUi(commons.elem("variant-list-container"), variants);
        this.populateProjectSoundUi(Commons.SoundLibrary)
    }
    
    initOnLoad () {
        const _ = this;
        this.menu_button_svg.addEventListener('click', e=>{
            console.log(this.commons.onMobileScreen)
            if (this.commons.onMobileScreen){
                if(!this.commons.sidePanelOpened){
                    this.commons.sidePanel.style.width = "80%";
                }else{
                    this.commons.sidePanel.style.width = "0%";
                }
            }
            this.commons.sidePanelOpened = !this.commons.sidePanelOpened;
        });
        this.showMetronomeHandle.addEventListener('click', e=>{
            if (this.commons.onMobileScreen){
                let navigationExcessBox = this.commons.elem('navigationExcessBox')
                _.commons.showBox(navigationExcessBox, event,
                    ()=>{navigationExcessBox.style.left = '';
                        navigationExcessBox.style.right = "0px";
                        navigationExcessBox.style.boxShadow = "0 12px 12px #444";
                        navigationExcessBox.style.animation = "stretchvertical 0.3s";
                        navigationExcessBox.style.transformOrigin = "top center"
                        _.commons.navTriangleDropDown.children[0].setAttribute('transform', 'rotate(180)')},
                    ()=>{navigationExcessBox.style.animation = "compressvertical 0.3s";
                        _.commons.navTriangleDropDown.children[0].setAttribute('transform', 'rotate(0)')}
                );
                if(this.commons.elem('rightpanel').style.width !== "80%"){
                    this.commons.elem('rightpanel').style.width = "80%";
                    this.commons.elem('rightpanel').style.display = 'block'
                    this.showMetronomeHandle.textContent = 'Hide metronome'
                }else{
                    this.commons.elem('rightpanel').style.width = "0%";
                    this.showMetronomeHandle.textContent = 'Show metronome'
                }
            }
        });
        
        this.variantTabElement.addEventListener('click', e =>{
            //Commons.selectElementFrom([this.soundTabElement, this.soundListContainer], [this.variantTabElement, this.variantListContainer]);
            Commons.selectElementFro({tabElement: this.soundTabElement, container: this.soundListContainer});
            this.commons.elem('instrumentToolsList').style.display = 'none'
            this.commons.hideToggleableIfShown();
        });

        this.soundTabElement.addEventListener('click', e =>{
            //Commons.selectElementFrom([this.variantTabElement, this.variantListContainer], [this.soundTabElement, this.soundListContainer]);
            Commons.selectElementFro({tabElement: this.soundTabElement, container: this.soundListContainer});
            this.commons.elem('instrumentToolsList').style.display = ''
            this.commons.hideToggleableIfShown();
        });

        this.commons.elem('instrumentToolsList').onclick = e => {
            this.commons.openSoundLibraryHandle.click()
        }

        Array.from(this.variantListContainer.children).forEach((element, n) => {
            element.onclick = e =>{
                if(this.activeVariantIndex !== n){
                    let editSubPanel = document.querySelector('#editsubpanel');
                    if (editSubPanel.style.width !== '0'){
                        editSubPanel.querySelector('#cancel').click()
                    }
                    this.commons.recordSongData[this.commons.activeSoundName] = this.variantsData[n].variant.songData[_.commons.activeSoundName];
                    this.record.buildTableFromSongData(this.commons.recordSongData[this.commons.activeSoundName])
                    this.#switchison = true;
                    Array.from(element.querySelectorAll('.switch:not(.switchon)')).forEach(button => {
                        button.classList.add("switchon")
                        button.click()
                    })
                    element.querySelector('.variant_state').innerHTML = VariantListing.eyeIcon;
                    Array.from(this.variantListContainer.children).forEach((elem, i) => {
                        if (elem === element) return
                        elem.querySelector('.variant_state').innerHTML = VariantListing.eyeSlashIcon;
                        elem.children[0].open = false;
                    })
                    this.commons.recordOption.metronome.beat = this.variantsData[n].metronome.beat;
                    this.commons.recordOption.metronome.bpm = this.variantsData[n].metronome.bpm;
                    document.querySelectorAll('#metronome-section .pseudo-tables input')[0].value = this.variantsData[n].metronome.bpm;
                    document.querySelectorAll('#metronome-section .pseudo-tables input')[1].value = this.variantsData[n].metronome.beat;
                    this.commons.recordOption.snapValPrecisionInterval = (this.variantsData[n].metronome.beat * 60 /
                        this.variantsData[n].metronome.bpm)/(4*this.variantsData[n].metronome.beat);

                    this.activeVariantIndex = n;
                }
            }
            element.querySelector('.segequaldivide').onclick = e => {
                let segments = this.variantsData[n].variant.segment
                let timeGap = Math.fround(this.commons.recordOption.intervalArray[this.commons.recordOption.intervalArray.length - 1]/segments.length)
                let lastEnd = -0.5;
                segments.forEach((seg, i) => {
                    seg.start = lastEnd+0.5;
                    let segStart = element.getElementsByClassName('segstart')[i];
                    segStart.textContent = seg.start.toFixed(1);
                    seg.end = timeGap*i + timeGap
                    let segEnd = element.getElementsByClassName('segend')[i];
                    segEnd.textContent = seg.end.toFixed(1);
                    lastEnd = seg.end
                })
                e.stopPropagation()
                e.preventDefault()
            }
        });

        Array.from(this.soundListContainer.children).forEach((element, n) => {
            element.onclick = e =>{
                this.commons.activeSoundName = element.textContent;
                if (!this.commons.recordSongData[this.commons.activeSoundName]) this.commons.recordSongData[this.commons.activeSoundName] = {left: [], right: []}
                this.record.buildTableFromSongData(this.commons.recordSongData[this.commons.activeSoundName])
                Commons.addClassTo([element], '.activeSound')
            }
        })
    
        this.saveButton.addEventListener('click', event => {
            this.saveToDatabase(uid)
        })
    }
    
    populateVariantUi(parent, variants){
        let temp_recordSongData = this.commons.recordSongData[this.commons.activeSoundName];
        if(variants[0] && variants[0].variant){
            variants.forEach((variantInfo, i) => {
                let listElement = this.commons.elem("variant-list-container").children[i] || document.createElement("li")
                let variantDetails = listElement.children[0] || document.createElement("details")
                let variantSummary = variantDetails.children[0] || document.createElement("summary")
                let eyeSvg = VariantListing.eyeSlashIcon;
                if(this.activeVariantIndex === i) {
                    eyeSvg = VariantListing.eyeIcon;
                    variantDetails.open = true
                }
                variantSummary.innerHTML = '<span>' + variantInfo.name + '</span><span>'+
                '<span class="segequaldivide">'+ VariantListing.segmentEqualDivide +'</span> <span class="variant_state">' + eyeSvg + '</span></span>';
                variantDetails.appendChild(variantSummary)
        
                variantInfo.variant.segment.forEach((segment, j) => {
                    let segmentDetail = variantDetails.querySelectorAll("details")[j] || document.createElement("details")
                    let segmentSummary = segmentDetail.children[0] || document.createElement("summary")
                    segmentSummary.innerHTML = "<span>Segment "+ (j+1) + '</span><button class="switch switchon"></button>'
                    let segmentInfo = segmentDetail.children[1] || document.createElement("div")
                    let controlsHTML = '<button class="seg_del">Delete</button>'
                    segmentInfo.innerHTML = 'Start : <span class="segstart">'+segment.start + '</span><br/>' + 
                    'End : <span class="segend">'+segment.end + '</span><br/>' + controlsHTML
        
                    segmentDetail.appendChild(segmentSummary)
                    segmentDetail.appendChild(segmentInfo)
                    variantDetails.appendChild(segmentDetail)
                })
                if (variantInfo.bpsApplied) _.commons.elem('bps_apply').textContent = 'Unapply bps'
        
                listElement.appendChild(variantDetails)
                parent.appendChild(listElement)
            })
            
            //Array.prototype.forEach.call(document.querySelectorAll('.switch'), showHideSegment)
            //Array.prototype.forEach.call(document.querySelectorAll('.seg_del'), deleteSegment)
            function showHideSegment(event){
                let target = event.target;
                let parent = target.parentElement;
                const segmentDetail = parent.parentElement;
                for (let i = 0; i<4 && parent.tagName !== 'LI'; i++) parent = parent.parentElement;
                if (parent.tagName !== 'LI') {console.log("can't find list element."); return}
                let index = Array.from(this.variantListContainer.children).indexOf(parent)
                const variantDetails = parent.children[0]
                let j = Array.from(variantDetails.children).indexOf(segmentDetail) - 1;
                let segment = variants[index].variant.segment[j];
                //console.log(variants[index].variant.segment, j)
        
                if (target.classList.contains('switchon')) target.classList.remove('switchon')
                else target.classList.add('switchon')
        
                //target.style.backgroundColor = "#b44";
                segment.shown = !segment.shown;
                let parentList = target.parentElement;
                let filteredSegment = variants[index].variant.segment.filter(seg => seg.shown)
                let songValues = Object.values(this.commons.recordSongData[this.commons.activeSoundName])
                for(let ii = 0; ii < songValues.length; ii++){
                    for(let jj = 0; jj < songValues[ii].length; jj++){
                        let finger = {i: [], n: [], k: []}
                        let tempHand = ii === 0 ? temp_recordSongData.left : temp_recordSongData.right;
                        filteredSegment.forEach(seg => {
                            let startResult = Commons.binarySearch(songValues[ii][jj].i, seg.start, 0.2)
                            let endResult = Commons.binarySearch(songValues[ii][jj].i, seg.end, 0.2)
                            if (startResult.found) startResult.index--;
                            finger.i.push(...songValues[ii][jj].i.slice(startResult.index, endResult.index))
                            finger.n.push(...songValues[ii][jj].n.slice(startResult.index, endResult.index))
                            finger.k.push(...songValues[ii][jj].k.slice(startResult.index, endResult.index))
                        })
                        tempHand[jj] = finger;
                    }
                }
                //console.log(temp_recordSongData)
                this.commons.recordSongData[this.commons.activeSoundName] = this.record.buildTableFromSongData(temp_recordSongData)
                temp_recordSongData = {left: [], right: []}
            }
        
            function deleteSegment(event) {
                let parent = event.target.parentElement;
                const segmentDetail = parent.parentElement;
                for (let i = 0; i<4 && parent.tagName !== 'LI'; i++) parent = parent.parentElement;
                if (parent.tagName !== 'LI') {console.log("can't find list element."); return}
                let index = Array.from(this.variantListContainer.children).indexOf(parent)
                const variantDetails = parent.children[0]
                let j = Array.from(variantDetails.children).indexOf(segmentDetail) - 1;
                let segment = variants[index].variant.segment[j];
        
                if (variants[index].variant.segment.length === 0) {
                    console.log('Can not delete last segment')
                    return
                }
                if (j > 0) {
                    variants[index].variant.segment[j-1].end = segment.end
                    segmentDetail.previousElementSibling.querySelector('.segend').textContent = segment.end
                } else {
                    variants[index].variant.segment[j+1].start = segment.start
                    segmentDetail.nextElementSibling.querySelector('.segstart').textContent = segment.start
                }
                variants[index].variant.segment.splice(j, 1)
                let segDetail = segmentDetail;
                for (let i = j; i < variants[index].variant.segment.length; i++){
                    segDetail = segDetail.nextElementSibling;
                    segDetail.children[0].children[0].textContent = 'Segment '+ (i+1)
                }
                //update database
                variantDetails.removeChild(segmentDetail)
            }
            
            //this.addSegment({variantList: variants, variantIndex: 0}, {start: 4, end: 4, shown: true})
            
            this.variantListContainer.querySelectorAll('button.switch').forEach(segShow =>{
                let showHideSegmentBound = showHideSegment.bind(this)
                segShow.onclick = showHideSegmentBound
            })
        
            this.variantListContainer.querySelectorAll('button.seg_del').forEach(segDel =>{
                let deleteSegmentBound = deleteSegment.bind(this)
                segDel.onclick = deleteSegmentBound
            })
        
            this.commons.recordOption.metronome.beat = variants[this.activeVariantIndex].metronome.beat;
            this.commons.recordOption.metronome.bpm = variants[this.activeVariantIndex].metronome.bpm;
            this.commons.recordOption.metronome.beatDivisor = variants[this.activeVariantIndex].metronome.beatDivisor || 1;
            document.querySelectorAll('#metronome-section .pseudo-tables input')[0].value = variants[this.activeVariantIndex].metronome.bpm;
            document.querySelectorAll('#metronome-section .pseudo-tables input')[1].value = variants[this.activeVariantIndex].metronome.beat;
            document.querySelectorAll('#metronome-section .pseudo-tables input')[2].min = this.commons.recordOption.metronome.beatDivisor;
            this.commons.recordOption.snapValPrecisionInterval = (60 / variants[this.activeVariantIndex].metronome.bpm)/this.commons.recordOption.metronome.beatDivisor;
            if (variants[this.activeVariantIndex].variant[this.commons.activeSoundName]) {
                temp_recordSongData = variants[this.activeVariantIndex].variant[this.commons.activeSoundName];
            }else temp_recordSongData = variants[this.activeVariantIndex].variant.songData[this.commons.activeSoundName];
            console.log(temp_recordSongData)
            this.record.buildTableFromSongData(temp_recordSongData);
            temp_recordSongData = {left: [], right: []}
        }
    }
    
    addSegment(varObj, toSegment){
        let variantObj = varObj.variantList[varObj.variantIndex];
        variantObj.variant.segment.push(toSegment)
        console.log(variantObj.variant.segment)
        //write to database
        let segmentDetail = document.createElement("details")
        let segmentSummary = document.createElement("summary")
        segmentSummary.innerHTML = "<span>Segment "+ variantObj.variant.segment.length + '</span><button class="switch switchon"></button>'
        let segmentInfo = document.createElement("div")
        let controlsHTML = '<button class="seg_del">Delete</button>'
        segmentInfo.innerHTML = 'Start : <span class="segstart">'+ toSegment.start + '</span><br/>' + 
        'End : <span class="segend">'+toSegment.end + '</span><br/>' + controlsHTML

        segmentDetail.appendChild(segmentSummary)
        segmentDetail.appendChild(segmentInfo)
        this.variantListContainer.children[varObj.variantIndex].children[0].appendChild(segmentDetail)
    }

    populateProjectSoundUi(projectSounds){
        console.log(Commons.SoundLibrary)
        Object.keys(projectSounds).forEach(soundName => {
            let li = document.createElement('li')
            li.textContent = soundName
            li.onclick = e =>{
                this.commons.activeSoundName = li.textContent;
                if (!this.commons.recordSongData[this.commons.activeSoundName]) this.commons.recordSongData[this.commons.activeSoundName] = {left: [], right: []}
                this.record.buildTableFromSongData(this.commons.recordSongData[this.commons.activeSoundName])
                Commons.addClassTo([li], '.activeSound')
            }
            this.soundListContainer.appendChild(li)
        })
    }
    
    saveToDatabase(uid, more){
        let inAppNotification = this.commons.elem('in_app_notification');
        let saveFunction = () => {
            let docRef = firestore.collection('users').doc(uid).collection('projectsdata').doc(''+projectIndex)
            let data = more ? {variants: projectData.variants, ...more} : {variants: projectData.variants}
            docRef.update(data).then(() => {
                console.log('Project saved, variant '+ this.activeVariantIndex, projectData)
                inAppNotification.innerHTML = '<svg width="2rem" height="2rem" viewBox="0 0 512 512">'+
                            '<path d="M24 354l154 134 l310 -289 l-20 -20 l-290 269 l-134 -114z" fill="#090"/>'+
                        '</svg>'+
                        '<span>Project saved successfully</span>'
                inAppNotification.style.display = 'flex';
                setTimeout(() => {
                    inAppNotification.style.display = 'none';
                }, 4000);
            }).catch(error => {
                console.error('Project not saved: ', error)
                inAppNotification.innerHTML = '<span>Project not saved. Check your internet connection and try again.</span>'
                inAppNotification.style.display = 'flex';
                setTimeout(() => {
                    inAppNotification.style.display = 'none';
                }, 4000);
            });
        }
        
        let lastToFinish = 0
        for (let [key, val] of Object.entries(this.commons.recordSongData)){
            projectData.variants[this.activeVariantIndex].variant.songData[key] = val
            Object.values(val).forEach(val1 =>{val1.forEach(val2 => {lastToFinish = Math.max(lastToFinish, val2.i[val2.i.length - 1]);});});
        }
        projectData.variants[this.activeVariantIndex].variant.playDuration = lastToFinish
        let numberInput = document.querySelectorAll('#metronome-section .pseudo-tables input');
        if(projectData.variants[this.activeVariantIndex].metronome.beat !== numberInput[1].value && 
            projectData.variants[this.activeVariantIndex].metronome.bpm !== numberInput[0].value){
            this.commons.triggerGuideModal({title: 'Alert', message: 'You are about to save a new metronome data for this'+
            ' project. Unless intentional, this could render your record out of tune. Consider setting metronome to default before saving.'}, {
                content: ['Save', 'Cancel'],
                triggerNext: [
                    ()=>{
                        this.commons.resetModalElements()
                        projectData.variants[this.activeVariantIndex].metronome.beatDivisor = numberInput[2].value
                        projectData.variants[this.activeVariantIndex].metronome.beat = numberInput[1].value
                        projectData.variants[this.activeVariantIndex].metronome.bpm = numberInput[0].value
                        //saveFunction()
                    },
                    ()=>{this.commons.resetModalElements()}
                ]
            })
        }else{
            //saveFunction()
        }
    }
}

class PianoVisuals{
    static noteFreq = [];

    constructor(commons, record){
        this.commons = commons;
        this.record = new Record(commons);
        this.canvas = this.commons.elem("renderCanvas");
        this.canvas.focus();
        this.transposeSelect = this.commons.elem('transposeSelect');
        this.transposeOffset = transposeSelect.value;
        this.camConstrainButton = this.commons.elem("camConstrain");
        this.constraintEnabled = false;
        this.sustainButton = this.commons.elem("sustain");
        this.sustainEnabled = false;
        this.currentNoteIndicator = document.querySelectorAll('.currentNote');
        this.previousNoteIndicator = document.querySelectorAll('.previousNote');
        this.pastNoteIndicator = document.querySelectorAll('.pastNote');
        this.notesIndicatorArray = [[0,0,0,0,0,0],[0,0,0,0,0,0]];

        this.seeker = document.querySelector("#playOptions #seeker");
        this.elapsedTimeText = document.querySelector("#playOptions #elapsedTime");
        
        this.engine = null;
        this.scene = null;
        this.sceneToRender = null;
        this.notePlaying = false;
        this.lastPlayedFreq = 0;
        this.keyboardOctaves = 6;
        this.sustainValue = 4;
        this.manuallyOptimized = false; 
        this.renderLoopActive = true;
        this.permissionToFreeze = false;
        
        this.computerPlayTone = null;
        this.blackKeysArray = [];
        this.whiteKeysList = [];
        this.whiteKeys2d = [];
        this.blackKeys2d = [];
        this.noOfHandsOnKeyboard = 2;
        this.bk = [1,3,6,8,10, 13,15,18,20,22, 25,27,30,32,34, 37,39,42,44,46, 49,51,54,56,58, 61,63,66,68,70];
        this.wk = [0,2,4,5,7,9,11, 12,14,16,17,19,21,23, 24,26,28,29,31,33,35, 36,38,40,41,43,45,47, 48,50,52,53,55,57,59, 60,62,64,65,67,69,71];
        this.keySwitch = [];
        this.oscList = [];
        this.isKeyLabelOpened = false;

        this.soundParams = {sustainValue: 6, decayTime: 2}
        
        let loading = commons.loadingScreenDiv;
        BABYLON.DefaultLoadingScreen.prototype.displayLoadingUI = function(){
            loading.style.display = 'block';
        }
        
        BABYLON.DefaultLoadingScreen.prototype.hideLoadingUI = function(){
            loading.style.opacity = '0';
            setTimeout(()=>{loading.style.display = 'none';}, 300);
            this._resizeLoadingUI();
            window.addEventListener("resize", this._resizeLoadingUI);
        }
        
        this.graphicElements = {}
        this.showScene()
    }
    
    initOnLoad(){
        const _ = this;
        window.addEventListener("resize", ()=>this.engine.resize(true));
        
        this.canvas.addEventListener("click", e => {
            this.commons.hideToggleableIfShown();
            this.commons.userTyping = false;
            if (this.commons.onMobileScreen) {
                this.commons.sidePanel.style.width = "0%";
                this.commons.sidePanelOpened = false;
            }
        });
        
        this.transposeSelect.addEventListener('change', (e) => {
            PianoVisuals.noteFreq = PianoVisuals.createNoteTable(8, 880, Number(this.transposeSelect.value));
            this.transposeSelect.blur()
        });
        
        this.camConstrainButton.addEventListener("click", e=>{
            this.constraintEnabled = !this.constraintEnabled;
            if (this.constraintEnabled){
                this.camConstrainButton.style.backgroundColor = "#444";
                this.commons.constrainCam();
            }else{
                this.camConstrainButton.style.backgroundColor = "#000";
                this.commons.unconstrainCam();
            }
        });
        this.commons.constrainCam();
        
        this.sustainButton.addEventListener('click', e=>{
            this.sustainEnabled = !this.sustainEnabled;
            if (this.sustainEnabled){
                this.sustainButton.style.backgroundColor = "#444";
            }else{
                this.sustainButton.style.backgroundColor = "#000";
            }
            this.sustainValue = 4;
        });
        this.commons.elem('freeze3d').addEventListener('click', e => {
            this.renderLoopActive = this.toggle3dRendering();
        });
    
        this.commons.open2DButton.onclick = ()=>{
            if(document.querySelector('.emphasized-element')) document.querySelector('.emphasized-element').classList.remove('emphasized-element');
            _.commons.hideToggleableIfShown();
            _.showKeyLabelPanel();
        }
    
        this.seeker.addEventListener('mousedown', event=>{
            _.commons.computerStartedSinging = false
        });
        this.seeker.addEventListener('change', event=>{
            let v = event.target.value;
            this.commons.playbackOffset = parseFloat(v);
            if(this.commons.playInfo.idListInfo[1])
            this.commons.playInfo.idListInfo[1]();
        });
    }
    
    static getFreq(key){
        let oct = Math.floor((key+36) / 12);
        let k = Math.abs(key+36) % 12;
        return PianoVisuals.noteFreq[oct][k];
    }
    

    static createNoteTable (howManyOct, f, transposeOffset) {
        let noteFreq = [];
        for(let i = 0; i<howManyOct; i++){
            noteFreq[i] = [];
        }
        for(let i = 0; i<noteFreq.length; i++){
            noteFreq[i][0] = f * Math.pow(2, i - 4 + ((transposeOffset+3)/12));
            noteFreq[i][1] = f * Math.pow(2, i - 4 + ((transposeOffset+4)/12));
            noteFreq[i][2] = f * Math.pow(2, i - 4 + ((transposeOffset+5)/12));
            noteFreq[i][3] = f * Math.pow(2, i - 4 + ((transposeOffset+6)/12)); //"D#"
            noteFreq[i][4] = f * Math.pow(2, i - 4 + ((transposeOffset+7)/12));
            noteFreq[i][5] = f * Math.pow(2, i - 4 + ((transposeOffset+8)/12));
            noteFreq[i][6] = f * Math.pow(2, i - 4 + ((transposeOffset+9)/12));
            noteFreq[i][7] = f * Math.pow(2, i - 4 + ((transposeOffset+10)/12));
            noteFreq[i][8] = f * Math.pow(2, i - 4 + ((transposeOffset+11)/12)); //G#
            noteFreq[i][9] = f * Math.pow(2, i - 4 + ((transposeOffset+12)/12));
            noteFreq[i][10] = f * Math.pow(2, i - 4 + ((transposeOffset+13)/12));
            noteFreq[i][11] = f * Math.pow(2, i - 4 + ((transposeOffset+14)/12));
        }
        return noteFreq;
    }

    
    showScene(){
        try {
            this.engine = new BABYLON.Engine(this.canvas, true, { preserveDrawingBuffer: true, stencil: true })
        } catch(e) {
            this.engine = new BABYLON.Engine(this.canvas, true, { preserveDrawingBuffer: true, stencil: true })
        }
        if (!this.engine) throw 'engine should not be null.';
        this.scene = this.createScene();
        this.sceneToRender = this.scene;
        
        this.engine.runRenderLoop(() => {
            if (this.sceneToRender) {
                this.sceneToRender.render();
            }
        });
    }
    
    createScene() {
        let canvas = this.engine.getRenderingCanvas(), _=this;
        let startingPoint;
        let currentMesh;
        
        this.commons.dTime = 0; 
        let startTimeVal;
        
        let pianoWaveForm = null;
        let currentWhiteKeyPosition = -13;
        
        // distance the camera has moved sideways
        let cameraOffset = 0; 
        
        //declaration and initializations for creations of keys of the keyboard.
        let whiteKey, blackKey;
        let whitePosition = 0;
        let whiteKeyWidth = 0;
        let octaveWidth = 0;
        
        this.engine.displayLoadingUI();
        let scene = new BABYLON.Scene(this.engine);
        scene.clearColor = new BABYLON.Color3(0.4, .5,.8);
        
        let camera = new BABYLON.ArcRotateCamera("camera1",0, 0, 30, new BABYLON.Vector3(0, 5, 10), scene);
        camera.upperRadiusLimit = 60;
        camera.lowerRadiusLimit = 10;
        camera.upperBetaLimit = Math.PI/2;
        camera.lowerBetaLimit = -Math.PI/2;
        camera.zoomOnFactor = 1.5;
        camera.position.z = -20;
        camera.setTarget(BABYLON.Vector3.Zero());
        //camera.attachControl(canvas, true);
        
    
        let light = new BABYLON.HemisphericLight("light", new BABYLON.Vector3(0, 1, 1), scene);
        light.intensity = 1;
        light.specular = new BABYLON.Color3(1, .5, 0)
        this.graphicElements.ground = BABYLON.MeshBuilder.CreateGround("ground", {width: 50, height: 50}, scene);
        this.graphicElements.ground.material = new BABYLON.StandardMaterial("groundMat");
        this.graphicElements.ground.material.diffuseColor = new BABYLON.Color3(0.4,0.4,0.4)
        this.graphicElements.ground.material.specularColor = new BABYLON.Color3(.4,.2,0)
        this.graphicElements.ground.material.backFaceCulling = false
        //this.graphicElements.ground.material.diffuseTexture = new BABYLON.Texture("./textures/tiles_stars_basecolor.jpg", scene);
        //this.graphicElements.ground.material.bumpTexture = new BABYLON.Texture("./textures/tiles_stars_normal.jpg", scene);
        this.graphicElements.ground.position.y = -15;
        this.graphicElements.ground.position.z = 20;
    
        this.graphicElements.frontWall = BABYLON.MeshBuilder.CreatePlane("frontwall", {width: 60, height: 28}, scene);
        this.graphicElements.frontWall.position.z = 30
        this.graphicElements.frontWall.material = new BABYLON.StandardMaterial("wallMat", scene);
        this.graphicElements.frontWall.material.diffuseColor = new BABYLON.Color3(.7,.5,.4)
        this.graphicElements.frontWall.material.specularColor = new BABYLON.Color3(.4,.2,0)
        
        this.graphicElements.particleSystem = new BABYLON.ParticleSystem('particle', 100)
        //this.graphicElements.particleSystem.particleTexture = new BABYLON.Texture("/textures/flare.png");
        this.graphicElements.particleSystem.emitter = null
        this.graphicElements.particleSystem.worldOffset = new BABYLON.Vector3(0, 0, 1.8)
        this.graphicElements.particleSystem.minEmitPower = 6;
        this.graphicElements.particleSystem.start();
        this.graphicElements.particleSystem.color1 = new BABYLON.Color4(0.7, 0.8, 1.0, 1.0);
        this.graphicElements.particleSystem.color2 = new BABYLON.Color4(0.2, 0.5, 1.0, 1.0);
        this.graphicElements.particleSystem.colorDead = new BABYLON.Color4(0, 0, 0.2, 0.0);
        this.graphicElements.particleSystem.minEmitBox = new BABYLON.Vector3(-0.2, -0.2, -0.2);
        this.graphicElements.particleSystem.maxEmitBox = new BABYLON.Vector3(0.2, 1.6, 1);
        this.graphicElements.particleSystem.updateSpeed = 0.07

        let alternatePianoBody;
        if (Commons.performanceLevel == Commons.NORMAL_PERFORMANCE){
            alternatePianoBody = BABYLON.MeshBuilder.CreatePlane("PianoBox", {width: 28, height: 16}, scene);
            alternatePianoBody.position = new BABYLON.Vector3(0, 2.2, 5);
        }else if (Commons.performanceLevel == Commons.HIGH_PERFORMANCE){
            /*setTimeout(() => {
                BABYLON.SceneLoader.ImportMesh("", "meshes/", "Piano.babylon", scene, function (mesh, ps, skltns) {
                    this.graphicElements.pianoBody = mesh[0];
                    this.graphicElements.pianoBody.scaling = new BABYLON.Vector3(14, 16, 16);
                    this.graphicElements.pianoBody.position = new BABYLON.Vector3(0, 2.2, 19.5);
                });
            }, 1500);*/
        }
    
        let whiteKeyMaterial = new BABYLON.StandardMaterial("whiteKeyMat", scene);
        whiteKeyMaterial.diffuseColor = new BABYLON.Color3(1,1,1);
        let blackKeyMaterial = new BABYLON.StandardMaterial("blackKeyMat", scene);
        blackKeyMaterial.diffuseColor = new BABYLON.Color3(0, 0, 0);
    
        function createWhiteKeys(idx, jdx){
            let noOfWhiteKeysInAnOctave = 8;
            let noOfWhiteKeysOnTheKeyboard = noOfWhiteKeysInAnOctave * PianoVisuals.noteFreq.length;
            let distBtwnWhiteKeys = .65;
            let whiteInstance;
            if (!whiteKey){
                whiteKey = BABYLON.MeshBuilder.CreateBox("key"+ jdx +idx, {width: .6, height: .3, depth: 4.8}, scene);
                whiteKey.position.x = currentWhiteKeyPosition;
                whiteKey.material = whiteKeyMaterial;
                whiteKey.setPivotMatrix(BABYLON.Matrix.Translation(0, -.3, -2.8));
                whiteKeyMaterial.freeze();
                _.whiteKeysList.push(whiteKey);
                whiteKey.convertToUnIndexedMesh();
            }else{
                whiteInstance = whiteKey.createInstance("key"+ jdx +idx);
                whiteInstance.position.x = currentWhiteKeyPosition;
                whiteInstance.setPivotMatrix(BABYLON.Matrix.Translation(0, -.3, -2.8));
                _.whiteKeysList.push(whiteInstance);
            }
            currentWhiteKeyPosition += distBtwnWhiteKeys;
            
            return !whiteInstance ? whiteKey.position.x : whiteInstance.position.x;
        }
    
        function createBlackKeys(x, idx, jdx){
            var blackOffset = .3;
            if (!blackKey){
                blackKey = BABYLON.MeshBuilder.CreateBox("key"+ jdx +idx, {width: .3, height: .6, depth: 2.8}, scene);
                blackKey.position.x = x + blackOffset;
                blackKey.position.y = .2;
                blackKey.position.z = 1;
                blackKey.setPivotMatrix(BABYLON.Matrix.Translation(0, -.6, -1.4));
                blackKeyMaterial.freeze();
                blackKey.material = blackKeyMaterial;
                blackKey.convertToUnIndexedMesh();
                _.blackKeysArray.push(blackKey);
            }else{
                let blackInstance = blackKey.createInstance("key"+ jdx +idx);
                blackInstance.position.x = x + blackOffset;
                blackInstance.position.y = .2;
                blackInstance.position.z = 1;
                blackInstance.setPivotMatrix(BABYLON.Matrix.Translation(0, -.3, -2.8));
                _.blackKeysArray.push(blackInstance);
            }
        }
        
        this.commons.setup = function(howManyOct, baseFreq){
            PianoVisuals.noteFreq = PianoVisuals.createNoteTable(8, baseFreq, _.transposeSelect.value);
    
            let x = 0;
            setTimeout(() => {
                for(let j = 0; j<howManyOct; j++){
                    for(let i = 0; i < PianoVisuals.noteFreq[j].length; i++){
                        if([1, 3, 6, 8, 10].indexOf(i) === -1){
                            x = createWhiteKeys(i, j);
                        }else{
                            createBlackKeys(x, i, j);
                        }
                    }
                }
            }, 1500);
            let sineTerms2 = new Float32Array([1,.85,0.388,0.1895,0.1385,0.10395,0.0717,0.045,0.022,0.007,0.0042,0.004,0.01,0.0268595451742011,0.0231412953349765,0.012673446908949719,0.0032184638822102493,0.000001993962250069198,0.001319835743713865,0.0021539903428633104,0.0009898923292822354,0.000040048953989200855,0.00011918517718574168,0.00013758023703168589,0.000006950971811991208,0.000012484597255698079,0.000004752118033929267,    6.046717415555988e-7,4.1971069566096074e-7,7.797830480583668e-8,3.7794010165722764e-9,5.118757305357835e-9,6.002058643846997e-10,2.4266916112705385e-11,6.298816101059203e-13,6.02157981144252e-14,1.6483690185494228e-14,2.114075971593984e-15,3.642321490737865e-17,8.646430185387688e-19,5.878361528313357e-21,2.9079895736490585e-22,2.2926980233852034e-24,4.931849190021794e-27,5.7756083753326316e-30,1.8583467136682407e-32,2.4041463242206162e-35,3.477796106302256e-39,9.867949244624119e-43,1.2715441260624947e-47]);
            let cosineTerms2 = new Float32Array([1,.85,0.388,0.1895,0.1385,0.10395,0.0717,0.045,0.022,0.007,0.0042,0.004,0.01,0.0268595451742011,0.0231412953349765,0.012673446908949719,0.0032184638822102493,0.000001993962250069198,0.001319835743713865,0.0021539903428633104,0.0009898923292822354,0.000040048953989200855,0.00011918517718574168,0.00013758023703168589,0.000006950971811991208,0.000012484597255698079,0.000004752118033929267,    6.046717415555988e-7,4.1971069566096074e-7,7.797830480583668e-8,3.7794010165722764e-9,5.118757305357835e-9,6.002058643846997e-10,2.4266916112705385e-11,6.298816101059203e-13,6.02157981144252e-14,1.6483690185494228e-14,2.114075971593984e-15,3.642321490737865e-17,8.646430185387688e-19,5.878361528313357e-21,2.9079895736490585e-22,2.2926980233852034e-24,4.931849190021794e-27,5.7756083753326316e-30,1.8583467136682407e-32,2.4041463242206162e-35,3.477796106302256e-39,9.867949244624119e-43,1.2715441260624947e-47]);
            pianoWaveForm = this.audioCtx.createPeriodicWave(sineTerms2, cosineTerms2);
            
            for(let i = 0; i< 7; i++){
                _.oscList[i] = [];
                _.keySwitch[i]= [false, false, false, false, false, false, false, false, false, false, false, false];
            }
        }
        
        this.commons.setup(this.keyboardOctaves, 880);
    
        this.commons.dispose = function(){
            this.whiteKeysList.forEach(element => {
                scene.removeMesh(element);
                element.dispose();
            });
            this.blackKeysArray.forEach(element => {
                scene.removeMesh(element);
                element.dispose();
            });
            this.oscList = [];
            PianoVisuals.noteFreq = [];
            this.keySwitch = [];
        }
    
        this.commons.startComputerTone = function (songData, config={preliminary: false, playingPartial: false, showPianoKeyVisuals: true, dest: undefined, recorder: undefined}){
            const arr = songData;
            let t = config.startWhen ? config.startWhen : _.commons.audioCtx.currentTime;
            let start;
            let u= 0;
            let lag = 0;
            let intervalStartIndex = config.playingPartial ? _.commons.recordOption.selectedIntervalIndex : 0;
            let selectedTime = config.playingPartial ? _.commons.recordOption.selectedTime : 0
            let {index, found} = Commons.binarySearch(_.commons.recordOption.intervalArray, selectedTime);
            let u1 = Math.max(index - 1, 0)
            let scaleFactor = 1
            let looperOscIndex = [], songPeriodicWaveForm = [];
            
            startTimeVal = t;
            function setTimeValuesTo(oscObj, finger){
                scaleFactor = typeof _.commons.bps === 'number' ? _.commons.bps / _.commons.playInfo.bps : _.commons.bps[0] / _.commons.playInfo.bps;
                scaleFactor = _.commons.recordOption.isRecording ? 1 : scaleFactor;
                for (let j = 0; j < finger.length; j++){
                    try{
                        let v = finger[j].v !== undefined ? finger[j].v : 1;
                        let keyLiftIndex = Math.floor(_.soundParams.gainCurve.length * finger[j].s/_.soundParams.sustainValue);
                        oscObj.osc1.frequency.setValueAtTime((finger[j].n[0] || finger[j].n), t + finger[j].i * scaleFactor);
                        if (Array.isArray(finger[j].n)) oscObj.osc1.frequency.exponentialRampToValueAtTime((finger[j].n[0] || finger[j].n), t + 0.2 + finger[j].i * scaleFactor);
                        oscObj.gain.gain.cancelAndHoldAtTime(t + finger[j].i * scaleFactor);
                        oscObj.gain.gain.setValueCurveAtTime(_.soundParams.gainCurve.map((vl, i) => {
                            if(i < keyLiftIndex) {return v * vl * 1}
                            else if (i < keyLiftIndex+5) return v * vl * Math.exp(-i+keyLiftIndex)
                            else return 0
                        }), t + finger[j].i * scaleFactor, _.soundParams.sustainValue);
                    }catch(e){console.log(e, (finger[j].n[finger[j].n.length - 1] || finger[j].n), t, finger[j].i, scaleFactor)}
                }
            }
                
            function looper(timeStamp){
                if (!start) start = timeStamp;
                let elapsed = timeStamp - start;
                let h;
                _.seeker.value = (elapsed/1000)+_.commons.playbackOffset;
                _.elapsedTimeText.textContent = parseFloat(_.seeker.value).toFixed(2);
                
                let endTime = _.commons.recordOption.isRecording ? 1000 * (_.commons.dTime + _.soundParams.sustainValue):
                1000 * ((_.commons.dTime * scaleFactor) + _.commons.playInfo.delay + _.soundParams.sustainValue);
                if(elapsed >= endTime || !_.commons.computerStartedSinging){
                    _.commons.stopComputerTone(false, config.recorder, config.soundName);
                    return
                }else{
                    h = requestAnimationFrame(looper);
                }
                let looperOscIndexEntry = looperOscIndex[u] || {interval: looperOscIndex[looperOscIndex.length-1]+6}
                if (elapsed >= ((looperOscIndexEntry.interval*1000*scaleFactor)+(_.commons.playInfo.delay*1000)) - lag-100){
                    lag += elapsed - (looperOscIndexEntry.interval * 1000*scaleFactor+(_.commons.playInfo.delay*1000));
                    
                    if(looperOscIndexEntry.key> 0){
                        setNoteIndicators(1, [_.previousNoteIndicator[1].innerHTML||'', _.currentNoteIndicator[1].innerHTML||'', _.notesIndicatorArray[1][u]||''])
                    }else{
                        setNoteIndicators(0, [_.previousNoteIndicator[0].innerHTML||'', _.currentNoteIndicator[0].innerHTML||'', _.notesIndicatorArray[0][u]||''])
                    }
                    
                    if (config.soundName === _.commons.activeSoundName){
                        u1++
                        _.record.playbackFollowIndicator(u1, 0)
                    }
                    do{
                        if (config.showPianoKeyVisuals){
                            _.rotateAndAddKey((looperOscIndex[u].key[looperOscIndex[u].key.length - 1] || looperOscIndex[u].key), 400, config.showParticle);
                        }
                        u++;
                    }while(looperOscIndex[u] && looperOscIndex[u].interval === looperOscIndex[u-1].interval)
                    _.commons.computerToneTimeStamps.push(h);
                }
            }
            if (!config.preliminary){
                if(!_.commons.computerOscillators[config.soundName]) _.commons.computerOscillators[config.soundName] = []
                Object.values(arr).forEach(hand => {
                    hand.forEach(finger => {
                        for(let i = 0; i < finger.i.length; i++){
                            let sustain = finger.s && finger.s[i] ? finger.s[i] : 4
                            let volume = finger.v && finger.v[i] ? finger.v[i] : 0.7
                            looperOscIndex.push({interval: finger.i[i], note: finger.n[i], key: finger.k[i] || 0, sus: sustain, vol: volume})
                        }
                    })
                })
                looperOscIndex.sort((a, b) => {return a.interval - b.interval})
                let sweepableFreqGroup = [[-36,-35]], groupsOf = (Commons.SoundLibrary[config.soundName] || config.soundFunction).soundOscGroupsOf;
                if (config.soundFunction) _.soundParams = config.soundFunction(0);
                else _.soundParams = Commons.SoundLibrary[config.soundName](0);
                for (let i = 0; i < Math.round(_.keyboardOctaves * 11/groupsOf); i++){
                    sweepableFreqGroup.push([])
                    for(let j = 0; j < groupsOf; j++)sweepableFreqGroup[i][j] = (i*groupsOf)-36+j
                }
                for (let i = 0; i< looperOscIndex.length; i++){
                    let groupKeyLead = sweepableFreqGroup[Math.floor(looperOscIndex[i].key[looperOscIndex[i].key.length - 1] || (looperOscIndex[i].key+36) / groupsOf)][0];
                    let waveEntry = songPeriodicWaveForm.find(v=>{
                        for(let ii = 0; ii < sweepableFreqGroup.length; ii++) {
                            for(let jj = 0; jj < sweepableFreqGroup[ii].length; jj++){
                                if(sweepableFreqGroup[ii][jj] === (looperOscIndex[i].key[looperOscIndex[i].key.length - 1] || looperOscIndex[i].key)) return groupKeyLead in v;
                            }
                        }
                        return false
                    })
                    if(!waveEntry){
                        let waveForm = {};
                        let groupFreqLead = PianoVisuals.getFreq(groupKeyLead)
                        if (sweepableFreqGroup.length > 2){
                            if (config.soundFunction) _.soundParams = config.soundFunction(groupFreqLead);
                            else _.soundParams = Commons.SoundLibrary[config.soundName](groupFreqLead);
                        }
                        waveForm[groupKeyLead] = {
                            periodicWave: _.commons.audioCtx.createPeriodicWave(_.soundParams.real, _.soundParams.imaginary),
                            oscHand: [{i: looperOscIndex[i].interval, n: looperOscIndex[i].note, k: looperOscIndex[i].key, s: looperOscIndex[i].sus, v: looperOscIndex[i].vol}]
                        }
                        _.commons.computerOscillators[config.soundName].push({
                            "osc1": _.commons.audioCtx.createOscillator(),
                            "gain": _.commons.audioCtx.createGain(),
                            //"delay": _.commons.audioCtx.createDelay(5.0)
                        })
                        songPeriodicWaveForm.push(waveForm)
                    }else{
                        waveEntry[groupKeyLead].oscHand.push({i: looperOscIndex[i].interval, n: looperOscIndex[i].note, k: looperOscIndex[i].key, s: looperOscIndex[i].sus, v: looperOscIndex[i].vol})
                    }
                }
                requestAnimationFrame(looper);
                for(let i = 0; i < songPeriodicWaveForm.length; i++){
                    for(let [key, entry] of Object.entries(songPeriodicWaveForm[i])){
                        _.commons.computerOscillators[config.soundName][i].osc1.setPeriodicWave(entry.periodicWave)
                        prepareOscillators(_.commons.computerOscillators[config.soundName][i], config.dest, t);
                        setTimeValuesTo(_.commons.computerOscillators[config.soundName][i], entry.oscHand);
                    }
                }
            }
    
            seeker.max = Math.abs(_.commons.dTime.toFixed(2));
            document.querySelector("#playOptions #totalTime").textContent = seeker.max;
            //_.commons.computerStartedSinging = true;
            return {startWhen: t}
        }
        
        this.commons.stopComputerTone = function (shouldPause=false, recorder=undefined, soundName=Commons.DEFAULT_SOUND){
            if(_.commons.computerOscillators[soundName] && _.commons.computerOscillators[soundName].length){
                if (!shouldPause) _.seeker.value = 0
                _.elapsedTimeText.textContent = _.commons.playbackOffset;
                _.commons.computerStartedSinging = false;
                _.commons.computerToneTimeStamps = [];
                
                
                Object.values(_.commons.computerOscillators[soundName]).forEach(val =>{
                    val.osc1.onended = ()=>{
                        if (soundName in Commons.SoundLibrary) _.commons.computerOscillators[soundName] = []
                        else delete _.commons.computerOscillators[soundName]
                    }
                    val.gain.gain.cancelScheduledValues(_.commons.audioCtx.currentTime);
                    val.osc1.frequency.cancelScheduledValues(_.commons.audioCtx.currentTime);
                    val.osc1.stop(_.commons.audioCtx.currentTime);
                    if (recorder && recorder.state !== 'inactive') recorder.stop()
                });
                _.commons.computerOscillators[soundName] = []
                _.commons.elem('oneSound-playback-record-button').style.display = 'unset'
                _.commons.elem('stop-playback-record-button').style.display = 'none'
                _.record.recordButton.parentElement.style.visibility = 'visible'
            }
        }
    
        function prepareOscillators(oscObj, dest, startWhen=_.commons.audioCtx.currentTime){
            oscObj.osc1.frequency.value = 880;
            oscObj.gain.gain.value = 0.0001;
            //oscObj.delay.delayTime.setValueAtTime(_.commons.playInfo.delay, _.commons.audioCtx.currentTime);
            oscObj.osc1.connect(oscObj.gain);
            //oscObj.gain.connect(oscObj.delay);
            oscObj.gain.connect(dest || _.commons.audioCtx.destination);
            oscObj.osc1.start(startWhen);
            _.commons.computerStartedSinging = true;
        }
        
        this.commons.playTone = function (freq, opt={delay:0, vol:Math.max((.75 * Math.exp(-freq/880)), .25), pressDuration:undefined}){
            let t = _.commons.audioCtx.currentTime;
            let oscs = [];
            let osc1 = _.commons.audioCtx.createOscillator();
            let keyGain = _.commons.audioCtx.createGain();
            osc1.connect(keyGain);
            keyGain.connect(_.commons.audioCtx.destination);
            keyGain.gain.value = opt.vol*.2;
            let sineTerms2 = null, cosineTerms2 = null, freqDivisions = [110, 165, 220, 330, 440, 660, 880, 1320, 1760, 2640, 3520, 4840, 7040];
            let soundParams = Commons.SoundLibrary[_.commons.activeSoundName](freq)
                    
            let pianoWaveForm = _.commons.audioCtx.createPeriodicWave(soundParams.real, soundParams.imaginary);
            osc1.setPeriodicWave(pianoWaveForm);
            osc1.frequency.value = freq;
            if(soundParams.raise) keyGain.gain.value = soundParams.raise.startGain;
            osc1.start(t + opt.delay);
            if(soundParams.raise) keyGain.gain.linearRampToValueAtTime(soundParams.raise.maxGain, t + soundParams.raise.raiseDuration);
            keyGain.gain.setValueCurveAtTime(soundParams.gainCurve, _.commons.audioCtx.currentTime, soundParams.sustainValue);
            if (_.sustainEnabled){
                osc1.stop(t + soundParams.sustainValue);
            }
            _.notePlaying = true;
            oscs.push({"osc1":{osc: osc1, gain: keyGain}}/*, "osc2": osc2*/);
            if(opt.pressDuration){
                _.commons.stopTone(oscs, .4, opt.pressDuration)
            }
            return oscs;
        }
    
        this.commons.stopTone = function(tone, sus=0.4, delay=0){
            if(tone){
                tone.forEach((t) => {
                    for(let [key, val] of Object.entries(t)){
                        val.gain.gain.cancelScheduledValues(_.commons.audioCtx.currentTime + delay)
                        let easeValues = new Float32Array(10);
                        for(let i = 0; i<easeValues.length; i++) easeValues[i] = val.gain.gain.value * Math.exp(-i)
                        val.gain.gain.setValueCurveAtTime(easeValues, _.commons.audioCtx.currentTime, sus + delay);
                        val.osc.stop(_.commons.audioCtx.currentTime + delay + sus);
                    }
                });
            }
        }
    
        this.commons.constrainCam = function(){
            camera.detachControl(canvas);
            camera.alpha = -1.58;
            camera.beta = 0.5;
            _.commons.rhsOctave = 3;
        }
    
        this.commons.unconstrainCam = function(){
            camera.attachControl(canvas, true);
        }
    
        let getGroundPosition = function () {
            // Use a predicate to get position on the ground
            let pickinfo = scene.pick(scene.pointerX, scene.pointerY, mesh => { return mesh == ground; });
            if (pickinfo.hit) {
                return pickinfo.pickedPoint;
            }
            return null;
        }
    
        function getIdFromMesh(mesh){
            return {octaveIndex: parseInt(mesh.id.slice(3, 4)), noteIndex: parseInt(mesh.id.slice(4))};
        }
    
        let onPointerDown = (evt) => {
            //this === canvas html element
            if (evt.button !== 0) {
                return;
            }
    
            // check if cursor is under a key
            let pickInfo = scene.pick(scene.pointerX, scene.pointerY/*, mesh => {
                if (this.graphicElements.ground) return mesh !== this.graphicElements.ground
                return null;
            }*/);
            if (pickInfo.hit) {
                currentMesh = pickInfo.pickedMesh;
                if (currentMesh){
                    if ([_.graphicElements.pianoBody, _.graphicElements.ground, _.graphicElements.frontWall].includes(currentMesh)) return
                    currentMesh.rotation.x = -Math.PI/42;
                    _.graphicElements.particleSystem.emitter = currentMesh
                }
                if (_.isKeyLabelOpened) document.getElementById(currentMesh.id).classList.add('pressedKey2d');
                if (!currentMesh) return
                var indexInfo = getIdFromMesh(currentMesh);
                if (isNaN(indexInfo.octaveIndex) || isNaN(indexInfo.octaveIndex)) return
                if (_.oscList[indexInfo.octaveIndex][indexInfo.noteIndex]){
                    _.commons.stopTone(_.oscList[indexInfo.octaveIndex][indexInfo.noteIndex])
                }
                let freq = PianoVisuals.noteFreq[indexInfo.octaveIndex][indexInfo.noteIndex];
                _.record.handleRecording({octave: indexInfo.octaveIndex, note: indexInfo.noteIndex, frequency: freq})
                if (_.lastPlayedFreq === freq) {
                    if(_.oscList[indexInfo.octaveIndex][indexInfo.noteIndex]) {
                        _.oscList[indexInfo.octaveIndex][indexInfo.noteIndex].forEach(function (t){
                            for(let [key, val] of Object.entries(t)){
                                val.osc.stop(_.commons.audioCtx.currentTime);
                            }
                        });
                    }
                }
                _.oscList[indexInfo.octaveIndex][indexInfo.noteIndex] = _.commons.playTone(freq);
                _.lastPlayedFreq = freq;
    
                setTimeout(function () {
                    camera.detachControl(canvas);
                }, 0);
            }
        }
    
        let onPointerUp = function () {
            //this === canvas html element
            if (_.notePlaying ) _.notePlaying = false;
            if (currentMesh) {
                currentMesh.rotation.x = 0;
                _.graphicElements.particleSystem.emitter = null
                _.graphicElements.particleSystem.reset();
                if (!_.constraintEnabled) camera.attachControl(canvas, true);
                if (_.isKeyLabelOpened) _.commons.elem(currentMesh.id).classList.remove('pressedKey2d');
                //if (!currentMesh) return
                let indexInfo = getIdFromMesh(currentMesh);
                if (isNaN(indexInfo.octaveIndex) || isNaN(indexInfo.octaveIndex)) return
                if (!_.sustainEnabled) _.commons.stopTone(_.oscList[indexInfo.octaveIndex][indexInfo.noteIndex])
                return;
            }
        }
    
        canvas.addEventListener("pointerdown", onPointerDown, false);
        canvas.addEventListener("pointerup", onPointerUp, false);
    
        scene.onDispose = function () {
            canvas.removeEventListener("pointerdown", onPointerDown);
            canvas.removeEventListener("pointerup", onPointerUp);
        }
    
        // Game/Render loop
        scene.onKeyboardObservable.add((kbInfo)=>{
            switch (kbInfo.type) {
                case BABYLON.KeyboardEventTypes.KEYDOWN:{
                    switch(kbInfo.event.keyCode){
                        
                    }
                }
                
            }
    
            //console.log(this.engine.getFps().toFixed() + " Fps");
        });
    
        window.onkeydown = function(e){
            if (!_.commons.userTyping){
                let whiteKeysList = _.whiteKeysList, blackKeysArray = _.blackKeysArray;
                let lhsOctave = _.commons.lhsOctave, rhsOctave = _.commons.rhsOctave;
                switch(e.keyCode){
                    case 37:
                        _.commons.rhsOctave--;
                        if (_.constraintEnabled){
                            cameraOffset -= 2;
                            camera.position.x -= 1;
                            camera.setTarget(new BABYLON.Vector3(cameraOffset,0,0));
                        }
                        break;
                    case 39:
                        _.commons.rhsOctave++;
                        if (_.constraintEnabled){
                            cameraOffset += 2;
                            camera.position.x += 1;
                            camera.setTarget(new BABYLON.Vector3(cameraOffset, 0, 0));
                        }
                        break;
                }
                switch(e.key){
                    case Commons.keyMaps.G2:{
                        let index = rhsOctave * 7 - 3;
                        if (whiteKeysList[index])
                            whiteKeysList[index].rotation.x = -Math.PI/42;
                        keydown({index: rhsOctave*7 - 3, white: true}, -5);
                        _.currentNoteIndicator[0].innerHTML = Commons.notekeys[7].note;
                        break
                    }
                    case Commons.keyMaps['G#2']:{
                        if (blackKeysArray[rhsOctave * 5 - 2])
                            blackKeysArray[rhsOctave * 5 - 2].rotation.x = -Math.PI/42;
                        keydown({index:rhsOctave*5 - 2, white:false}, -4);
                        _.currentNoteIndicator[0].innerHTML = Commons.notekeys[8].note;
                        break
                    }
                    case Commons.keyMaps.A2:{
                        if (whiteKeysList[rhsOctave * 7 - 2])
                            whiteKeysList[rhsOctave * 7 - 2].rotation.x = -Math.PI/42;
                        keydown({index:rhsOctave*7 - 2, white:true}, -3);
                        _.currentNoteIndicator[0].innerHTML = Commons.notekeys[9].note;
                        break
                    }
                    case Commons.keyMaps['A#2']:{
                        if (blackKeysArray[rhsOctave * 5 - 1])
                            blackKeysArray[rhsOctave * 5 - 1].rotation.x = -Math.PI/42;
                        keydown({index:rhsOctave*5 - 1, white:false}, -2);
                        _.currentNoteIndicator[0].innerHTML = Commons.notekeys[10].note;
                        break
                    }
                    case Commons.keyMaps.B2:{
                        if (whiteKeysList[rhsOctave * 7 - 1])
                            whiteKeysList[rhsOctave * 7 - 1].rotation.x = -Math.PI/42;
                        keydown({index:rhsOctave*7 - 1, white:true}, -1);
                        _.currentNoteIndicator[0].innerHTML = Commons.notekeys[11].note;
                        break
                    }
                    case Commons.keyMaps.C3:{
                        if (whiteKeysList[rhsOctave * 7])
                            whiteKeysList[rhsOctave * 7].rotation.x = -Math.PI/42;
                        keydown({index:rhsOctave*7, white:true});
                        _.currentNoteIndicator[1].innerHTML = Commons.notekeys[0].note;
                        break
                    }
                    case Commons.keyMaps['C#3']:{
                        if (blackKeysArray[rhsOctave * 5])
                            blackKeysArray[rhsOctave * 5].rotation.x = -Math.PI/42;
                        keydown({index:rhsOctave*5 + 5, white:false}, 1);
                        _.currentNoteIndicator[1].innerHTML = Commons.notekeys[1].note;
                        break
                    }
                    case "w" :{
                        if (whiteKeysList[rhsOctave * 7 + 1])
                            whiteKeysList[rhsOctave * 7 + 1].rotation.x = -Math.PI/42;
                        keydown({index:rhsOctave*7 + 1, white:true}, 2);
                        _.currentNoteIndicator[1].innerHTML = Commons.notekeys[2].note;
                        break;
                    } 
                    case "3" :{
                        if (blackKeysArray[rhsOctave * 5 + 1])
                            blackKeysArray[rhsOctave * 5 + 1].rotation.x = -Math.PI/42;
                        keydown({index:rhsOctave*5 + 1, white:false}, 3);
                        _.currentNoteIndicator[1].innerHTML = Commons.notekeys[3].note;
                        break;
                    } 
                    case "e": { //KEY MI OR E
                        if (whiteKeysList[rhsOctave * 7 + 2])
                            whiteKeysList[rhsOctave * 7 + 2].rotation.x = -Math.PI/42;
                        keydown({index:rhsOctave*7 + 2, white:true}, 4);
                        _.currentNoteIndicator[1].innerHTML = Commons.notekeys[4].note;
                        break;
                    } 
                    case "r" :{
                        if (whiteKeysList[rhsOctave * 7 + 3])
                            whiteKeysList[rhsOctave * 7 + 3].rotation.x = -Math.PI/42;
                        keydown({index:rhsOctave*7 + 3, white:true}, 5);
                        _.currentNoteIndicator[1].innerHTML = Commons.notekeys[5].note;
                        break;
                    }
                    case "5" :{
                        if (blackKeysArray[rhsOctave * 5 + 2])
                            blackKeysArray[rhsOctave * 5 + 2].rotation.x = -Math.PI/42;
                        keydown({index:rhsOctave*5 + 2, white:false}, 6);
                        _.currentNoteIndicator[1].innerHTML = Commons.notekeys[6].note;
                        break;
                    } 
                    case "t" :{
                        if (whiteKeysList[rhsOctave * 7 + 4])
                            whiteKeysList[rhsOctave * 7 + 4].rotation.x = -Math.PI/42;
                        keydown({index:rhsOctave*7 + 4, white:true}, 7);
                        _.currentNoteIndicator[1].innerHTML = Commons.notekeys[7].note;
                        break;
                    }
                    case "6" :{
                        if (blackKeysArray[rhsOctave * 5 + 3])
                            blackKeysArray[rhsOctave * 5 + 3].rotation.x = -Math.PI/42;
                        keydown({index:rhsOctave*5 + 3, white:false}, 8);
                        _.currentNoteIndicator[1].innerHTML = Commons.notekeys[8].note;
                        break;
                    } 
                    case "y" :{
                        if (whiteKeysList[rhsOctave * 7 + 5])
                            whiteKeysList[rhsOctave * 7 + 5].rotation.x = -Math.PI/42;
                        keydown({index:rhsOctave*7 + 5, white:true}, 9);
                        _.currentNoteIndicator[1].innerHTML = Commons.notekeys[9].note;
                        break;
                    }
                    case "7" :{
                        if (blackKeysArray[rhsOctave * 5 + 4])
                            blackKeysArray[rhsOctave * 5 + 4].rotation.x = -Math.PI/42;
                        keydown({index:rhsOctave*5 + 4, white:false}, 10);
                        _.currentNoteIndicator[1].innerHTML = Commons.notekeys[10].note;
                        break;
                    } 
                    case "u" :{
                        if (whiteKeysList[rhsOctave * 7 + 6])
                            whiteKeysList[rhsOctave * 7 + 6].rotation.x = -Math.PI/42;
                        keydown({index:rhsOctave*7 + 6, white:true}, 11);
                        _.currentNoteIndicator[1].innerHTML = Commons.notekeys[11].note;
                        break;
                    }
                    case "i" :{
                        if (whiteKeysList[rhsOctave * 7 + 7]){
                            whiteKeysList[rhsOctave * 7 + 7].rotation.x = -Math.PI/42;
                            keydown({index:rhsOctave*7 + 7, white:true}, 12);
                            _.currentNoteIndicator[1].innerHTML = Commons.notekeys[0].note;
                        }
                        break;
                    }
                    case "9" :{
                        if (blackKeysArray[rhsOctave * 5 + 5]){
                            blackKeysArray[rhsOctave * 5 + 5].rotation.x = -Math.PI/42;
                            keydown({index:rhsOctave*5 + 5, white:false}, 13);
                            _.currentNoteIndicator[1].innerHTML = Commons.notekeys[1].note;
                        }
                        break;
                    } 
                    case "o" :{
                        if (whiteKeysList[rhsOctave * 7 + 8]){
                            whiteKeysList[rhsOctave * 7 + 8].rotation.x = -Math.PI/42;
                            keydown({index:rhsOctave*7 + 8, white:true}, 14);
                            _.currentNoteIndicator[1].innerHTML = Commons.notekeys[2].note;
                        }break;
                    } 
                    case "0" :{
                        if (blackKeysArray[rhsOctave * 5 + 6]){
                            blackKeysArray[rhsOctave * 5 + 6].rotation.x = -Math.PI/42;
                            keydown({index:rhsOctave*5 + 6, white:false}, 15);
                            _.currentNoteIndicator[1].innerHTML = Commons.notekeys[3].note;
                        }break;
                    }
                    case "p" :{
                        if (whiteKeysList[rhsOctave * 7 + 9]){
                            whiteKeysList[rhsOctave * 7 + 9].rotation.x = -Math.PI/42;
                            keydown({index:rhsOctave*7 + 9, white:true}, 16);
                            _.currentNoteIndicator[1].innerHTML = Commons.notekeys[4].note;
                        }break;
                    } 
                    case "[" :{
                        if (whiteKeysList[rhsOctave * 7 + 10]){
                            whiteKeysList[rhsOctave * 7 + 10].rotation.x = -Math.PI/42;
                            keydown({index:rhsOctave*7 + 10, white:true}, 17);
                            _.currentNoteIndicator[1].innerHTML = Commons.notekeys[5].note;
                        }break;
                    } 
                    case "=": {
                        if (blackKeysArray[rhsOctave * 5 + 7]){
                            blackKeysArray[rhsOctave * 5 + 7].rotation.x = -Math.PI/42;
                            keydown({index:rhsOctave*5 + 7, white:false}, 18);
                            _.currentNoteIndicator[1].innerHTML = Commons.notekeys[6].note;
                        }break;
                    }
                    case "]" :{
                        if (whiteKeysList[rhsOctave * 7 + 11]){
                                whiteKeysList[rhsOctave * 7 + 11].rotation.x = -Math.PI/42;
                                keydown({index:rhsOctave*7 + 11, white:true}, 19);
                                _.currentNoteIndicator[1].innerHTML = Commons.notekeys[7].note;
                            }break;
                    }
                    case "\\" :{
                        if (blackKeysArray[rhsOctave * 5 + 8]){
                            blackKeysArray[rhsOctave * 5 + 8].rotation.x = -Math.PI/42;
                                keydown({index:rhsOctave*5 + 8, white:false}, 20);
                                _.currentNoteIndicator[1].innerHTML = Commons.notekeys[8].note;
                            }break;
                    }case "'" :{
                            if (whiteKeysList[rhsOctave * 7 + 12]){
                                whiteKeysList[rhsOctave * 7 + 12].rotation.x = -Math.PI/42;
                                keydown({index:rhsOctave*7 + 12, white:true}, 21);
                                _.currentNoteIndicator[1].innerHTML = Commons.notekeys[9].note;
                            }break;
                    }
    
                    case "z" : {
                        whiteKeysList[lhsOctave*7].rotation.x = -Math.PI/42;
                        keydown({index:lhsOctave*7, white:true}, 0, true);
                        _.currentNoteIndicator[0].innerHTML = Commons.notekeys[0].note;
                        break;
                    }
                    case "x" : {
                        whiteKeysList[lhsOctave*7+ 1].rotation.x = -Math.PI/42;
                        keydown({index:lhsOctave*7 + 1, white:true}, 2, true);
                        _.currentNoteIndicator[0].innerHTML = Commons.notekeys[2].note;
                        break;
                    }
                    case "c" :{
                        whiteKeysList[lhsOctave*7+ 2].rotation.x = -Math.PI/42;
                        keydown({index:lhsOctave*7 + 2, white:true}, 4, true);
                        _.currentNoteIndicator[0].innerHTML = Commons.notekeys[4].note;
                    } break;
                    case "v" : {
                        whiteKeysList[lhsOctave*7+ 3].rotation.x = -Math.PI/42;
                        keydown({index:lhsOctave*7 + 3, white:true}, 5, true);
                        _.currentNoteIndicator[0].innerHTML = Commons.notekeys[5].note;}break;
                    case "b" : {
                        whiteKeysList[lhsOctave*7+ 4].rotation.x = -Math.PI/42;
                        keydown({index:lhsOctave*7 + 4, white:true}, 7, true);
                        _.currentNoteIndicator[0].innerHTML = Commons.notekeys[7].note;
                    } break;
                    case "n" : {
                        whiteKeysList[lhsOctave*7+ 5].rotation.x = -Math.PI/42;
                        keydown({index:lhsOctave*7 + 5, white:true}, 9, true);
                        _.currentNoteIndicator[0].innerHTML = Commons.notekeys[9].note;
                    } break;
                    case "m" : {
                        whiteKeysList[lhsOctave*7+ 6].rotation.x = -Math.PI/42;
                        keydown({index:lhsOctave*7 + 6, white:true}, 11, true);
                        _.currentNoteIndicator[0].innerHTML = Commons.notekeys[11].note;
                    } break;
                    case "," : {
                        whiteKeysList[lhsOctave*7+ 7].rotation.x = -Math.PI/42;
                        keydown({index:lhsOctave*7 + 7, white:true}, 12, true);
                        _.currentNoteIndicator[0].innerHTML = Commons.notekeys[0].note;
                    } break;
                    case "." : {
                        whiteKeysList[lhsOctave*7+ 8].rotation.x = -Math.PI/42;
                        keydown({index:lhsOctave*8, white:true}, 14, true);
                        _.currentNoteIndicator[0].innerHTML = Commons.notekeys[2].note;
                    } break;
                    case "/" : {
                        whiteKeysList[lhsOctave*7+ 9].rotation.x = -Math.PI/42;
                        keydown({index:lhsOctave*7 + 9, white:true}, 16, true);
                        _.currentNoteIndicator[0].innerHTML = Commons.notekeys[4].note;
                    } break;
                }
            }
        }
    
        window.onkeyup = function(e){
            let whiteKeysList = _.whiteKeysList, blackKeysArray = _.blackKeysArray;
            let lhsOctave = _.commons.lhsOctave, rhsOctave = _.commons.rhsOctave;
            if (!_.commons.userTyping){
                let fps = _.engine.getFps().toFixed();
                if (!_.manuallyOptimized){
                    if (fps == Math.max(16, fps)){
                        Commons.performanceLevel = Commons.HIGH_PERFORMANCE;
                    } else if (fps == Math.min(fps, 9)) {
                        Commons.performanceLevel = Commons.LOW_PERFORMANCE;
                        _.manuallyOptimized = true;
                        _.commons.optimizeForLowPerfDevice([_.graphicElements.pianoBody, _.graphicElements.ground, _.graphicElements.frontWall]);
                        camera.lowerRadiusLimit = 40
                        //if(_.permissionToFreeze) _.renderLoopActive = _.toggle3dRendering();
                    } else {
                        Commons.performanceLevel = Commons.NORMAL_PERFORMANCE;
                        _.commons.optimizeForLowPerfDevice([_.graphicElements.ground, _.graphicElements.frontWall]);
                    }
                }
                switch(e.key){
                    case "d":{
                        let index = rhsOctave * 7 - 3;
                        if (whiteKeysList[index])
                            whiteKeysList[index].rotation.x = 0;
                        keyup({index:rhsOctave*7 - 3, white:true}, -5);
                        //indicatorBoard.innerHTML = "G";
                        break
                    }
                    case "s":{
                        if (blackKeysArray[rhsOctave * 5 - 2])
                            blackKeysArray[rhsOctave * 5 - 2].rotation.x = 0;
                        keyup({index:rhsOctave * 5 - 2, white:false}, -4);
                        //indicatorBoard.innerHTML = "G#";
                        break
                    }
                    case "a":{
                        if (whiteKeysList[rhsOctave * 7 - 2])
                            whiteKeysList[rhsOctave * 7 - 2].rotation.x = 0;
                        keyup({index:rhsOctave*7 - 2, white:true}, -3);
                        break
                    }
                    case "`":
                        if (blackKeysArray[rhsOctave * 5 - 1])
                            blackKeysArray[rhsOctave * 5 - 1].rotation.x = 0;
                        keyup({index:rhsOctave * 5 - 1, white:false}, -2);
                        break
                    case "1":{
                        if (whiteKeysList[rhsOctave * 7 - 1])
                            whiteKeysList[rhsOctave * 7 - 1].rotation.x = 0;
                        keyup({index:rhsOctave*7 - 1, white:true}, -1);
                        break
                    }
                    case "q" : {
                        whiteKeysList[rhsOctave * 7].rotation.x = 0;
                        keyup({index:rhsOctave*7, white:true});
                        break;
                    }
                    case "2" : {
                        blackKeysArray[rhsOctave * 5].rotation.x = 0;
                        keyup({index:rhsOctave * 5, white:false}, 1);
                        break;
                    }
                    case "w" : {
                        whiteKeysList[rhsOctave * 7 + 1].rotation.x = 0;
                        keyup({index:rhsOctave*7 + 1, white:true}, 2);
                        break;
                    }
                    case "3" : {
                        blackKeysArray[rhsOctave * 5 + 1].rotation.x = 0;
                        keyup({index:rhsOctave * 5 + 1, white:false}, 3);
                        break;
                    }
                    case "e" : {
                        whiteKeysList[rhsOctave * 7 + 2].rotation.x = 0;
                        keyup({index:rhsOctave*7 + 2, white:true}, 4);
                        break;
                    }
                    case "r" : { //f key
                        whiteKeysList[rhsOctave * 7 + 3].rotation.x = 0;
                        keyup({index:rhsOctave*7 + 3, white:true}, 5);
                        break;
                    }
                    case "5" :{
                        whiteKeysList[rhsOctave * 5 + 2].rotation.x = 0;
                        keyup({index:rhsOctave*5 + 2, white:false}, 6);
                        break;
                    } 
                    case "t" : {
                        whiteKeysList[rhsOctave * 7 + 4].rotation.x = 0;
                        keyup({index:rhsOctave*7 + 4, white:true}, 7);
                        break;
                    }
                    case "6" : {
                        blackKeysArray[rhsOctave * 5 + 3].rotation.x = 0;
                        keyup({index:rhsOctave * 5 + 3, white:false}, 8);
                        break;
                    }
                    case "y" : {
                        whiteKeysList[rhsOctave * 7 + 5].rotation.x = 0;
                        keyup({index:rhsOctave*7 + 5, white:true}, 9);
                        break;
                    }
                    case "7" : {
                        blackKeysArray[rhsOctave * 5 + 4].rotation.x = 0;
                        keyup({index:rhsOctave * 5 + 4, white:false}, 10);
                        break;
                    }
                    case "u" : {
                        whiteKeysList[rhsOctave * 7 + 6].rotation.x = 0;
                        keyup({index:rhsOctave*7 + 6, white:true}, 11);
                        break;
                    }
                    case "i" : {
                        if (whiteKeysList[rhsOctave * 7 + 7])
                            whiteKeysList[rhsOctave * 7 + 7].rotation.x = 0;
                        keyup({index:rhsOctave*7 + 7, white:true}, 12);
                        break;
                    }
                    case "9" :{
                        if (blackKeysArray[rhsOctave * 5 + 5]){
                            blackKeysArray[rhsOctave * 5 + 5].rotation.x = 0;
                            keyup({index:rhsOctave * 5 + 5, white:false}, 13);
                        }
                        break;
                    } 
                    case "o" :{
                        if (whiteKeysList[rhsOctave * 7 + 8]){
                            whiteKeysList[rhsOctave * 7 + 8].rotation.x = 0;
                            keyup({index:rhsOctave*7 + 8, white:true}, 14);
                        }break;
                    }
                    case "0" :{
                        if (blackKeysArray[rhsOctave * 5 + 6]){
                            blackKeysArray[rhsOctave * 5 + 6].rotation.x = 0;
                            keyup({index:rhsOctave * 5 + 6, white:false}, 15);
                        }break;
                    }
                    case "p" :{
                        if (whiteKeysList[rhsOctave * 7 + 9]){
                                whiteKeysList[rhsOctave * 7 + 9].rotation.x = 0;
                                keyup({index:rhsOctave*7 + 9, white:true}, 16);
                            }break;
                        } 
                    case "[" :{
                        if (whiteKeysList[rhsOctave * 7 + 10]){
                                whiteKeysList[rhsOctave * 7 + 10].rotation.x = 0;
                                keyup({index:rhsOctave*7 + 10, white:true}, 17);
                            }break;
                    } 
                    case "=" : {
                        if (blackKeysArray[rhsOctave * 5 + 7]){
                            blackKeysArray[rhsOctave * 5 + 7].rotation.x = 0;
                            keyup({index:rhsOctave * 5 + 7, white:false}, 18);
                        }break;
                    }
                    case "]" :{
                            if (whiteKeysList[rhsOctave * 7 + 11]){
                                whiteKeysList[rhsOctave * 7 + 11].rotation.x = 0;
                                keyup({index:rhsOctave*7 + 11, white:true}, 19);
                            }break;
                    }
                    case "\\" :{
                        if (blackKeysArray[rhsOctave * 5 + 8]){
                            blackKeysArray[rhsOctave * 5 + 8].rotation.x = 0;
                                keyup({index:rhsOctave*5 + 7, white:false}, 20);
                            }break;
                    }case "'" :{
                            if (whiteKeysList[rhsOctave * 7 + 12]){
                                whiteKeysList[rhsOctave * 7 + 12].rotation.x = 0;
                                keyup({index:rhsOctave*7 + 12, white:true}, 21);
                            }break;
                    }
                    
                    case "z" :{
                        whiteKeysList[lhsOctave*7 + 0].rotation.x = 0;
                        keyup({index:lhsOctave*7 + 0, white:true}, 0, true);
                        break;
                    }
                    case "x" :{
                        whiteKeysList[lhsOctave*7 + 1].rotation.x = 0;
                        keyup({index:lhsOctave*7 + 1, white:true}, 2, true);
                        break;
                    }
                    case "c" :{
                        whiteKeysList[lhsOctave*7 + 2].rotation.x = 0;
                        keyup({index:lhsOctave*7 + 2, white:true}, 4, true);
                        break;
                    }
                    case "v" :{
                        whiteKeysList[lhsOctave*7 + 3].rotation.x = 0;
                        keyup({index:lhsOctave*7 + 3, white:true}, 5, true);
                        break;
                    }case "b" :{
                        whiteKeysList[lhsOctave*7 + 4].rotation.x = 0;
                        keyup({index:lhsOctave*7 + 4, white:true}, 7, true);
                        break;
                    }
                    case "n" :{
                        whiteKeysList[lhsOctave*7 + 5].rotation.x = 0;
                        keyup({index:lhsOctave*7 + 5, white:true}, 9, true);
                        break;
                    }
                    case "m":{
                        whiteKeysList[lhsOctave*7 + 6].rotation.x = 0;
                        keyup({index:lhsOctave*7 + 6, white:true}, 11, true);
                        break;
                    }
                    case ",":{ 
                        whiteKeysList[lhsOctave*7 + 7].rotation.x = 0;
                        keyup({index:lhsOctave*7 + 7, white:true}, 12, true);
                        break;
                    }
                    case ".":{ 
                        whiteKeysList[lhsOctave*7 + 8].rotation.x = 0;
                        keyup({index:lhsOctave*7 + 8, white:true}, 14, true);
                        break;
                    }
                    case "/":{ 
                        whiteKeysList[lhsOctave*7 + 9].rotation.x = 0;
                        keyup({index:lhsOctave*7 + 9, white:true}, 16, true);
                        break;
                    }
                }
            }
        }
    
        function keydown(which, keyOffset=0, useAbsoluteOffset=false){
            if(which.white) _.whiteKeys2d[which.index].classList.add('pressedKey2d');
            else _.blackKeys2d[which.index].classList.add('pressedKey2d');
            
            if (!useAbsoluteOffset){
                let rhsOctave = _.commons.rhsOctave;
                let k = keyOffset;
                    let c= 0;
                    if (k > 11) c = 1;
                    else if (k < 0) c = -1;
                    
                    k = k < 0 ? 12 + k : k% 12;
                if(_.keySwitch[_.commons.rhsOctave+c][k] === false){
                    let freq = PianoVisuals.noteFreq[rhsOctave+c][k];
                    _.record.handleRecording({octave: rhsOctave + c, note: k, frequency: freq});
                    
                    if (_.lastPlayedFreq === freq) {
                        if(_.oscList[rhsOctave+c][k]) {
                            _.oscList[rhsOctave+c][k].forEach((t) => {
                                for(let [key, val] of Object.entries(t)){
                                    val.osc.stop(_.commons.audioCtx.currentTime);
                                }
                            });
                        }
                    }
                    _.oscList[rhsOctave+c][k] = _.commons.playTone(freq);
                    _.lastPlayedFreq = freq;
                    _.keySwitch[rhsOctave+c][k] = true;
                } 
            }else {
                let oct = _.commons.lhsOctave;
                if (keyOffset >= 12){
                    keyOffset %= 12;
                    oct++;
                }
                if(_.keySwitch[oct][keyOffset] === false){
                    let freq = PianoVisuals.noteFreq[oct][keyOffset];
                    _.record.handleRecording({octave: oct, note: keyOffset, frequency: freq});
                    _.oscList[oct][keyOffset] = _.commons.playTone(freq);
                    _.keySwitch[oct][keyOffset] = true;
                }
            }
        }
    
        function keyup(which, keyOffset=0, useAbsoluteOffset=false){
            if(which.white) _.whiteKeys2d[which.index].classList.remove('pressedKey2d');
            else _.blackKeys2d[which.index].classList.remove('pressedKey2d');
            if (_.notePlaying )_.notePlaying = false;
            
            let k = keyOffset;
            if (!useAbsoluteOffset){
                let rhsOctave = _.commons.rhsOctave;
                let c= 0;
                if (k > 11) c = 1;
                else if (k < 0) c = -1;
                
                k = k < 0 ? 12 + k : k;
                if (!_.sustainEnabled) _.commons.stopTone(_.oscList[rhsOctave+c][k % 12]);
                _.keySwitch[rhsOctave+c][k % 12] = false;
            }else {
                let oct = _.commons.lhsOctave;
                if (keyOffset >= 12){
                    keyOffset %= 12;
                    oct++;
                }
                if (!_.sustainEnabled) _.commons.stopTone(_.oscList[oct][keyOffset]);
                _.keySwitch[oct][keyOffset] = false;
            }
            _.commons.tutorialInfo.notePressing.count++;
            if(_.commons.firstTime){
                if(_.commons.tutorialInfo.listeningForNotes){
                    if(_.commons.tutorialInfo.notePressing.count > _.commons.tutorialInfo.notePressing.limit){
                        _.commons.triggerGuideModal({message: '<p>You should now shift your attention over to the left panel where a list '+
                        'of chords, scales and songs are. If you are on a mobile device, click on the search button on the menu bar to '+ 
                        'display it. Clicking on any of the list will ofcourse start playing the sounds. Try pressing any.</p>'},
                        {
                            content: ['Continue', 'Exit tour'],
                            triggerNext: [()=>{
                                _.commons.tutorialInfo.listeningForNotes = false;
                                _.commons.tutorialInfo.notePressing.count = 0;
                                Commons.addClassTo([_.commons.sidePanel],'.emphasized-element');
                                _.commons.resetModalElements();
                            },
                            () => {window.localStorage.setItem('showTour', 'no');
                            _.commons.firstTime = false;
                            _.commons.resetModalElements()}]
                        });
                    }
                }
            }
        }
    
        /**
            * This function defines the animation that happens at the start.
            */
        (function (toAlpha, toBeta, toRadius) {
            let animCamAlpha = new BABYLON.Animation("animCam", "alpha", 30, BABYLON.Animation.ANIMATIONTYPE_FLOAT, BABYLON.Animation.ANIMATIONLOOPMODE_CYCLE);
    
            let keysAlpha = [{frame: 0, value: camera.alpha}, {frame: 100, value: toAlpha}];
    
            let animCamBeta = new BABYLON.Animation("animCam", "beta", 30,
                BABYLON.Animation.ANIMATIONTYPE_FLOAT,
                BABYLON.Animation.ANIMATIONLOOPMODE_CYCLE);
    
            let keysBeta = [{frame: 0, value: camera.beta}, {frame: 75, value: toBeta}];
            
            let animCamRadius = new BABYLON.Animation("animCam", "radius", 30,
                BABYLON.Animation.ANIMATIONTYPE_FLOAT,
                BABYLON.Animation.ANIMATIONLOOPMODE_CYCLE);
    
            let keysRadius = [{frame: 0, value: camera.radius}, {frame: 100, value: toRadius}];
    
            animCamAlpha.setKeys(keysAlpha);
            animCamBeta.setKeys(keysBeta);
            animCamRadius.setKeys(keysRadius);
    
            camera.animations.push(animCamAlpha);
            camera.animations.push(animCamBeta);
            camera.animations.push(animCamRadius);
            scene.beginAnimation(camera, 0, 100, false, 1, function () { });
    
        })(-1.58, 0.5, 20);
    
        let options = new BABYLON.SceneOptimizerOptions(40, 2000);
        options.addOptimization(new BABYLON.HardwareScalingOptimization(0, 1));
        options.addCustomOptimization(function () {
            ground.material.diffuseTexture = null;
            ground.material.bumpTexture = null;
            //skybox.dispose();
            return true;
        }, function () {
            return "Turning mirror off";
        });
        options.addOptimization(new BABYLON.HardwareScalingOptimization(0, 3));
        options.addCustomOptimization(function () {
            whiteKeysList.forEach(function(val, i){
                val.dispose();
                scene.debugLayer.show({embedMode: true});
            });
            return true;
        }, function () {
            return "Turning ground off";
        });
    
        let optimizer = new BABYLON.SceneOptimizer(scene, options);
        create2dKeyboardAlt(_.commons.twoDContainer);
        
        function create2dKeyboardAlt(twoDContainer){
            for (let idx = 0; idx < _.keyboardOctaves; idx++){
                let keyList = PianoVisuals.noteFreq[idx];
                let octaveElem = document.createElement("div");
                octaveWidth = /*(twoDContainer.offsetWidth - (2 * 7))/6*/240;
                octaveElem.style.width = octaveWidth + 'px';
                //if (idx > 0) octaveElem.style.marginLeft = '-42px';
                octaveElem.className = "octave";
        
                whitePosition = 0;
        
                keyList.forEach(function(key, i) {
                    if ([1,3,6,8,10].indexOf(i) === -1 ) {
                        octaveElem.appendChild(createKey(i, idx, key, true));
                    }
                });
                let w = [1, 3, 5, 6, 8, 10];
                for(let i=1; i<=6; i++){
                    if(i!=3){
                        let keyElement = createKey(w[i-1], idx, keyList[w[i-1]], false);
                        keyElement.style.left = (whiteKeyWidth*i)+(2*(i-1)) - (whiteKeyWidth/4) +'px';
                        octaveElem.appendChild(keyElement);
                    }
                }
                twoDContainer.appendChild(octaveElem);
            }
            _.whiteKeys2d = document.getElementsByClassName("whiteKey2d");
            _.blackKeys2d = document.getElementsByClassName("blackKey2d");
        }
        
        function createKey(note, octave, freq, white) {
            let keyElement = document.createElement("div");
            let labelElement = document.createElement("p");
            labelElement.className = 'keylabeltext';
            let keyMapElement = document.createElement("div");
            keyMapElement.className = 'keylabeltext';
        
            if (white){
                keyElement.className = "whiteKey2d";
                whiteKeyWidth = (octaveWidth - (7 * 2)) / 7;
                keyElement.style.width = whiteKeyWidth + "px";
                keyElement.style.left = whitePosition + 'px';
                labelElement.style.color = 'black';
                labelElement.style.top = '70%';
            }else{
                keyElement.className = "blackKey2d";
                labelElement.style.left = '10%';
                keyElement.style.width = whiteKeyWidth /2 + 'px';
            }
            keyElement.id = 'key' + octave + note;
            keyElement.dataset["octave"] = octave;
            keyElement.dataset["note"] = note;
            keyElement.dataset["frequency"] = freq;
        
            labelElement.innerHTML = Commons.notekeys[note].note + "<sub>" + octave + "</sub>";
            if (Commons.keyMaps[note + octave])
                keyMapElement.innerHTML = ''+ Commons.keyMaps[note+ octave];
            keyMapElement.style.marginBottom = "2px";
            keyMapElement.style.textAlign = "center";
            keyElement.appendChild(labelElement);
            keyElement.appendChild(keyMapElement);
        
            keyElement.addEventListener("mousedown", notePressed, false);
            keyElement.addEventListener("mouseup", noteReleased, false);
        
            return keyElement;
        }
        
        function notePressed(event) {
            if (event.buttons & 1) {
                let dataset = event.target.dataset;
                if (!dataset.octave){
                    dataset = event.target.parentElement.dataset;
                    if (!dataset.octave) dataset = event.target.parentElement.parentElement.dataset;
                }
                _.record.handleRecording(dataset);
                    
                let oct = dataset.octave;
                let key = dataset["note"];
                if (oct && !_.keySwitch[oct][key]) {
                    if (_.lastPlayedFreq === dataset["frequency"]) {
                        if(_.oscList[oct][key]) {
                            _.oscList[oct][key].forEach(function (t){
                                for(let [key, val] of Object.entries(t)){
                                    val.osc.stop(_.commons.audioCtx.currentTime);
                                }
                            });
                        }
                    }
                    _.oscList[oct][key] = _.commons.playTone(dataset["frequency"]);
                    _.lastPlayedFreq = dataset["frequency"];
                    _.keySwitch[oct][key] = true;
                }
                const whites = [0,2,4,5,7,9,11];
                const blacks = [1,3,6,8,10];
                if (blacks.indexOf(parseInt(key)) == -1){
                    let whiteIndex = 7 * parseInt(oct) + whites.indexOf(parseInt(key));
                    _.whiteKeysList[whiteIndex].rotation.x = -Math.PI/42;
                    _.whiteKeys2d[whiteIndex].classList.add('pressedKey2d');
                }else{
                    let blackIndex = 5 * parseInt(oct) + blacks.indexOf(parseInt(key));
                    _.blackKeysArray[blackIndex].rotation.x = -Math.PI/42;
                    _.blackKeys2d[blackIndex].classList.add('pressedKey2d');
                }
            }
        }
        
        function noteReleased(event) {
            let dataset = event.target.dataset;
            if (!dataset.octave){
                dataset = event.target.parentElement.dataset;
                if (!dataset.octave) dataset = event.target.parentElement.parentElement.dataset;
            }
            let oct = dataset["octave"];
            let key = dataset["note"];
            if (oct && !_.sustainEnabled) {
                _.commons.stopTone(_.oscList[oct][key]);
            }
            _.oscList[oct][key] = null;
            _.keySwitch[oct][key] = false;
            
            const whites = [0,2,4,5,7,9,11];
            const blacks = [1,3,6,8,10];
            if (blacks.indexOf(parseInt(key)) == -1){
                let whiteIndex = 7 * parseInt(oct) + whites.indexOf(parseInt(key));
                _.whiteKeysList[whiteIndex].rotation.x = 0;
                _.whiteKeys2d[whiteIndex].classList.remove('pressedKey2d');
            }else{
                let blackIndex = 5 * parseInt(oct) + blacks.indexOf(parseInt(key));
                _.blackKeysArray[blackIndex].rotation.x = 0;
                _.blackKeys2d[blackIndex].classList.remove('pressedKey2d');
            }
            _.commons.tutorialInfo.notePressing.count++;
        }

        function setNoteIndicators(hand, setValues){
            _.pastNoteIndicator[hand].innerHTML = setValues[0];
            _.previousNoteIndicator[hand].innerHTML = setValues[1];
            _.currentNoteIndicator[hand].innerHTML = setValues[2];
        }

        return scene;
    }
    
    rotateAndAddKey(k, timeout, particles) {
        const _ = this
        let particleSystem;
        if(particles){
            particleSystem = new BABYLON.ParticleSystem('particle', 100)
            particleSystem.particleTexture = new BABYLON.Texture("./textures/flare.png");
            particleSystem.worldOffset = new BABYLON.Vector3(0, 0, 2)
            particleSystem.minEmitPower = 6;
            particleSystem.color1 = new BABYLON.Color4(Math.random(), Math.random(), Math.random(), 1.0);
            particleSystem.color2 = new BABYLON.Color4(Math.random(), Math.random(), Math.random(), 1.0);
            particleSystem.colorDead = new BABYLON.Color4(0, 0, 0.2, 0.0);
            particleSystem.minEmitBox = new BABYLON.Vector3(-0.2, -0.2, -0.2);
            particleSystem.maxEmitBox = new BABYLON.Vector3(0.2, 1.6, 1);
            particleSystem.updateSpeed = 0.07
        }
        let helper = (xk, meshArray, twoDArray) => {
            let index = xk.indexOf(k+36);
            meshArray[index].rotation.x = -Math.PI/42;
            if (particles){
                particleSystem.emitter = meshArray[index]
                particleSystem.start();
            }
            if(twoDArray[index]) twoDArray[index].classList.add('pressedKey2d');
            setTimeout(() => {
                meshArray[index].rotation.x = 0;
                if(particles) particleSystem.stop();
                if(twoDArray[index]) twoDArray[index].classList.remove('pressedKey2d');
            }, timeout);
        }
        if (_.bk.indexOf(k+36) >= 0){
            helper(_.bk, _.blackKeysArray, _.blackKeys2d)
        } else {
            helper(_.wk, _.whiteKeysList, _.whiteKeys2d)
        }
    }
    
    resizeEngine(){
        this.engine.resize(true);
        this.sceneToRender.render();
    }
    
    toggle3dRendering(){
        this.renderLoopActive ? this.engine.stopRenderLoop() : 
            this.engine.runRenderLoop(() => {
                if (this.sceneToRender) {
                    this.sceneToRender.render();
                }
            });
        return !this.renderLoopActive;
    }
    
    showKeyLabelPanel(){
        if (this.isKeyLabelOpened){
            setTimeout(()=>{
                this.commons.twoDContainer.style.display = 'none';
            }, 400)
        }else{
            this.commons.twoDContainer.style.display = 'flex';
        }
        this.isKeyLabelOpened = !this.isKeyLabelOpened;
    }
    
    getRecord() {
        return this.record;
    }
}

class Record{
    constructor(commons){
        this.commons = commons;
        this.keyTimeSliderContainer = document.querySelector("#keyTimeSliderContainer");
        this.recordButton = this.commons.elem('record-button');
        this.recordPlaybackButton = this.commons.elem('record-playback-button');
        this.stopPlaybackRecordButton = this.commons.elem('stop-playback-record-button');
        this.recordTable = this.commons.elem('record-table');
        this.editSubPanel = this.commons.elem('editsubpanel');
        this.editSubPanelTab = document.querySelectorAll('#editsubpanel .tab-element');
        this.keyTimeRow = this.commons.elem('keyTimeRow');
        this.leftHandCell = document.getElementsByClassName('hand-cell')[0];
        this.rightHandCell = document.getElementsByClassName('hand-cell')[1];
        this.addFingerButton = document.querySelectorAll('.add-button');
        this.navigationExcessBox = this.commons.elem('navigationExcessBox');
        this.snapToBeatSwitch = this.commons.elem('snapToBeat');
        this.snapToMetronomeVal = this.commons.elem("snapValues");
        this.deleteOneIntervalRecordDataOption = this.commons.timingBox.querySelector("#delete_one");
        this.deleteAllRecordData = this.commons.timingBox.querySelector("#delete_all");
        this.metronomeSection = document.querySelector('#metronome-section');
        this.timeType = document.querySelectorAll('.timing-type');
        this.fingerRowSelectOption = this.commons.elem("finger-row-select");
        this.fingerRowMuteOption = this.commons.elem('finger-row-mute')
        this.fingerRowDeleteOption = this.commons.elem("finger-row-delete");
        this.undoButton = this.commons.elem("undo");
        this.redoButton = this.commons.elem("redo");
        
        this.intervalTab = this.editSubPanel.querySelector('#interval-tab')
        this.noteTab = this.editSubPanel.querySelector('#note-tab')
        this.editIntervalContainer = this.editSubPanel.querySelector('#interval')
        this.editNoteContainer = this.editSubPanel.querySelector('#note')
        this.applyRecordEdit = this.editSubPanel.querySelector('#apply');
        this.cancelRecordEdit = this.editSubPanel.querySelector('#cancel');

        this.preEditRecordSongData = commons.recordSongData[commons.activeSoundName];
        this.preEditIntervalArray = commons.recordOption.intervalArray;
        this.timeStampMetronome = [];
        this.recordHistory = {
            undo: {}, redo: {}
        }
        this.recordDataEditList = {left: [], right: []}
        this.mutedFingers = [[],[]];
        this.noteChangeRelativeIndex = 0;
        this.timeoutHandle = {keyTimeSliderTimeoutHandler: -1}
        this.dataCellDataContainer = this.createCellDataContainer(0);
        this.tips = {suggestToIncreaseStepDivisor: 0}
    }
    
    initOnLoad() {
        const _ = this;
        this.commons.navTriangleDropDown.onclick = event => {
            _.commons.showBox(_.navigationExcessBox, event,
                ()=>{_.navigationExcessBox.style.left = '';
                    _.navigationExcessBox.style.right = "0px";
                    _.navigationExcessBox.style.boxShadow = "0 12px 12px #444";
                    _.navigationExcessBox.style.animation = "stretchvertical 0.3s";
                    _.navigationExcessBox.style.transformOrigin = "top center"
                    _.commons.navTriangleDropDown.querySelector('.dropdowntriangle').setAttribute('transform', 'rotate(180)')},
                ()=>{_.navigationExcessBox.style.animation = "compressvertical 0.3s";
                    _.commons.navTriangleDropDown.querySelector('.dropdowntriangle').setAttribute('transform', 'rotate(0)')}
            );
        }
    
        this.recordTable.parentElement.onscroll = event => {
            let timingBoxButton = _.commons.elem("floating-timing-option-button");
            if (_.recordTable.parentElement.scrollLeft > 150) {
                timingBoxButton.style.display = "block";
            }else timingBoxButton.style.display = "none";
        }
        this.commons.tableTrianglePointer.parentElement.onclick = event => {
            _.commons.showBox(_.commons.timingBox, event,
                ()=>{_.commons.timingBox.style.transformOrigin = "bottom left";
                    _.commons.tableTrianglePointer.setAttribute('transform', 'rotate(180)')},
                ()=>_.commons.tableTrianglePointer.setAttribute('transform', 'rotate(0)')
            );
        }
        this.commons.elem("floating-timing-option-button").onclick = event => {
            _.commons.showBox(_.commons.timingBox, event,
                ()=>{_.commons.timingBox.style.transformOrigin = "bottom left";
                _.commons.tableTrianglePointer.setAttribute('transform', 'rotate(180)')},
                ()=>_.commons.tableTrianglePointer.setAttribute('transform', 'rotate(0)')
            );
        }
        
        this.recordButton.addEventListener('click', event => {
            let startSvg = _.commons.elem('start_record_svg')
            let stopSvg = _.commons.elem('stop_record_svg')
            if (startSvg.style.display !== 'none') {
                _.commons.computerStartedSinging = false
                _.startRecord();
                startSvg.style.display = 'none'
                stopSvg.style.display = 'block'
                _.recordPlaybackButton.parentElement.style.visibility = 'hidden'
            }else {
                _.stopRecordButton();
                _.commons.dTime = _.commons.recordOption.intervalArray[_.commons.recordOption.intervalArray.length-1] || 0;
                _.redisplayRecordControl();
                
                let li = this.commons.elem("variant-list-container").children[variantListing.activeVariantIndex]
                let lastSegStart = li.getElementsByClassName('segstart');
                lastSegStart = lastSegStart[lastSegStart.length - 1]
                let lastSegEnd =  li.getElementsByClassName('segend')
                lastSegEnd = lastSegEnd[lastSegEnd.length - 1]
                lastSegEnd.textContent = this.commons.recordOption.intervalArray[this.commons.recordOption.intervalArray.length - 1]
                projectData.variants[variantListing.activeVariantIndex].variant.segment[projectData.variants[variantListing.activeVariantIndex]
                .variant.segment.length - 1].end = this.commons.recordOption.intervalArray[this.commons.recordOption.intervalArray.length - 1]
                stopSvg.style.display = 'none'
                startSvg.style.display = 'block'
                _.recordPlaybackButton.parentElement.style.visibility = 'visible'
            }
            //firebase.analytics().logEvent('record');
        });
        document.querySelector('#record-button + select').addEventListener('change', event => {
            this.recordButton.click()
            let recordSvg = this.commons.elem('start_record_svg')
            if (document.querySelector('#record-button + select').selectedIndex === 0) {
                recordSvg.innerHTML = '<circle class="non-interactive" cx="10" cy="10" r="7" fill="red" ></circle>'+
                '<circle class="non-interactive" cx="10" cy="10" r="10" stroke="red" stroke="1" fill="transparent"></circle>'
            }else recordSvg.innerHTML = '<circle class="non-interactive" cx="10" cy="10" r="7" fill="red" ></circle>'+
            '<circle class="non-interactive" cx="10" cy="10" r="10" stroke="red" stroke="1" fill="transparent" stroke-width="2" stroke-dasharray="4"></circle>'
        })
        this.recordPlaybackButton.onclick = e => {
            let startSvg = _.commons.elem('oneSound-playback-record-button')
            let stopSvg = this.stopPlaybackRecordButton
            let recordPlaybackButtonSelect = document.querySelector('#record-playback-button + select')
            _.commons.computerStartedSinging = false
            if (startSvg.style.display !== 'none') {
                _.commons.recordOption.isRecording = true;
                if (recordPlaybackButtonSelect.selectedIndex === 0){
                    _.commons.dTime = _.commons.recordOption.intervalArray[_.commons.recordOption.intervalArray.length-1] || 0;
                    let playbackData = {}
                    for (let [instrumentName, instrumentData] of Object.entries(_.commons.recordSongData)){
                        _.commons.dTime = Math.max(_.commons.dTime, Commons.lastToFinish(instrumentData))
                        if(!playbackData.startWhen) playbackData = this.commons.startComputerTone(instrumentData, {soundFunction: Commons.SoundLibrary[instrumentName], showPianoKeyVisuals: instrumentName === Commons.DEFAULT_SOUND, soundName: instrumentName})
                        else this.commons.startComputerTone(instrumentData, {soundFunction: Commons.SoundLibrary[instrumentName], showPianoKeyVisuals: instrumentName === Commons.DEFAULT_SOUND, startWhen: playbackData.startWhen, soundName: instrumentName})
                    }
                }else if(recordPlaybackButtonSelect.selectedIndex === 1){
                    if(!_.recordTable.querySelector('.keyDot')) return
                    _.commons.dTime = _.commons.recordOption.intervalArray[_.commons.recordOption.intervalArray.length-1];
                    let mutedRecordSongData = this.muteRecordSongData()
                    _.commons.startComputerTone(mutedRecordSongData, {soundName: _.commons.activeSoundName});
                }else{
                    if(!_.recordTable.querySelector('.keyDot')) return
                    _.commons.dTime = _.commons.recordOption.intervalArray[_.commons.recordOption.intervalArray.length-1] - _.commons.recordOption.selectedTime;
                    let mutedRecordSongData = this.muteRecordSongData()
                    let subsetRecordSongData = _.getSubsetRecordSongData(mutedRecordSongData);
                    _.commons.startComputerTone(subsetRecordSongData, {preliminary: false, playingPartial: true, showPianoKeyVisuals: true, soundName: _.commons.activeSoundName});
                }
                startSvg.style.display = 'none'
                stopSvg.style.display = 'block'
                _.recordButton.parentElement.style.visibility = 'hidden'
            }else {
                stopSvg.style.display = 'none';
                startSvg.style.display = 'unset'
                _.recordButton.parentElement.style.visibility = 'visible'
            }
        }
        document.querySelector('#record-playback-button + select').addEventListener('change', event => {
            this.recordPlaybackButton.click()
            let playbackSvg = this.commons.elem('oneSound-playback-record-button')
            let recordPlaybackButtonSelect = document.querySelector('#record-playback-button + select')
            if (recordPlaybackButtonSelect.selectedIndex === 0) {
                playbackSvg.innerHTML = '<circle class="non-interactive" cx="13.5" cy="13.5" r="12" fill="transparent" stroke="grey" stroke-width="1.5"/>'+
                '<path d="M9,4.5 L9,22.5 22.5,13.5 z " fill="transparent" stroke="black"/>'
            }else if(recordPlaybackButtonSelect.selectedIndex === 1){
                playbackSvg.innerHTML = '<circle class="non-interactive" cx="13.5" cy="13.5" r="12" fill="transparent" stroke="grey" stroke-width="1.5"/>'+
                '<path d="M9,4.5 L9,22.5 22.5,13.5 z " fill="#770"/>'
            }else playbackSvg.innerHTML = '<circle class="non-interactive" cx="13.5" cy="13.5" r="12" fill="transparent" stroke="grey" stroke-width="1.5"/>'+
            '<path d="M9,4.5 L9,22.5 22.5,13.5 z " fill="transparent" stroke="black" stroke-width="2" stroke-dasharray="4"/>'
        })

        document.querySelector('#extendGrid').onclick = e => {
            _.createEmptyGridTimeline(12)
        }
    
        this.keyTimeSliderContainer.querySelector('#snapToKeyIntervalCheckbox').addEventListener('change', event => {
            let slider = this.keyTimeSliderContainer.querySelector('#keyTimeSlider')
            if(event.target.checked){
                slider.step = _.commons.recordOption.snapValPrecisionInterval;
            }else{
                slider.step = _.commons.recordOption.snapValPrecisionInterval/document.querySelector('#subIntervalInput').valueAsNumber;
            }
        })
        this.keyTimeSliderContainer.querySelector('#keyTimeSlider').addEventListener('change', event => {
            let value = parseFloat(event.target.value)
            _.onIntervalSlide(value);
            const newValue = Number((event.target.value - event.target.min) * 100 / (event.target.max - event.target.min))-event.target.min;
            let rangeVal = _.keyTimeSliderContainer.querySelector(".range-value")
            rangeVal.innerHTML = '<span>'+value.toFixed(1)+'</span>';
            rangeVal.style.left = (newValue)+'%';
            rangeVal.querySelector('span').style.display = 'block';
            if (_.timeoutHandle.keyTimeSliderTimeoutHandler !== -1) clearTimeout(_.timeoutHandle.keyTimeSliderTimeoutHandler)
            _.timeoutHandle.keyTimeSliderTimeoutHandler = setTimeout(()=>{rangeVal.querySelector('span').style.display = 'none'},1500)
        });
        document.querySelector('#offsetIntervalsByInput').addEventListener('change', event => {
            let value = parseInt(event.target.value || 0)*_.commons.recordOption.snapValPrecisionInterval
            let songData = Object.values(this.recordDataEditList);
            let preEditRecordSongData = Object.values(this.preEditRecordSongData);
            songData.forEach((v1, i)=>{
                v1.forEach((v2, ii)=>{
                    v2.i.forEach((index, iii)=>{v2.i[iii] = preEditRecordSongData[i][ii].i[iii] + value})
                })
            })
            for(let i = 0; i < this.commons.recordOption.intervalArray.length; i++){
                this.commons.recordOption.intervalArray[i] = _.preEditIntervalArray[i] + value;
                this.keyTimeRow.children[i+1].children[0].textContent = this.commons.recordOption.intervalArray[i].toFixed(4);
            }
        })
        this.undoButton.addEventListener('click', ()=>{
            if (!_.recordHistory.undo[_.commons.activeSoundName]) {
                _.recordHistory.redo[_.commons.activeSoundName] = []
                _.recordHistory.undo[_.commons.activeSoundName] = []
            }
            let undoAction = _.recordHistory.undo[_.commons.activeSoundName].pop()
            if(undoAction){
                _.recordHistory.redo[_.commons.activeSoundName].push(_.commons.recordSongData[_.commons.activeSoundName])
                _.commons.recordSongData[_.commons.activeSoundName] = undoAction;
                if (!_.recordHistory.undo[_.commons.activeSoundName].length) _.undoButton.setAttribute('disable', 'disable')
                _.buildTableFromSongData(undoAction)
            }
        })
        this.redoButton.addEventListener('click', ()=>{
            if (!_.recordHistory.redo[_.commons.activeSoundName]) {
                _.recordHistory.redo[_.commons.activeSoundName] = []
                _.recordHistory.undo[_.commons.activeSoundName] = []
            }
            let redoAction = _.recordHistory.redo[_.commons.activeSoundName].pop()
            if(redoAction){
                _.recordHistory.undo[_.commons.activeSoundName].push(_.commons.recordSongData[_.commons.activeSoundName])
                _.commons.recordSongData[_.commons.activeSoundName] = redoAction;
                if (!_.recordHistory.redo[_.commons.activeSoundName].length) _.redoButton.setAttribute('disable', 'disable')
                _.buildTableFromSongData(redoAction)
            }
        })
    
        this.addFingerButton[0].addEventListener('click', event=> {
            if(Commons.recordEditModes === Commons.RECORD_MODE) _.addNewFinger(true);
        });
        this.addFingerButton[1].addEventListener('click', event=> {
            if(Commons.recordEditModes === Commons.RECORD_MODE) _.addNewFinger();
        });
        this.timeType[0].addEventListener('click', event => {
            for(let i = 1; i < this.keyTimeRow.children.length-1; i++){
                //gets the Text/html of the interval time row children
                this.keyTimeRow.children[i].children[0].textContent = this.commons.recordOption.intervalArray[i-1].toFixed(4);
            }
            this.commons.recordOption.isIntervalRelative = false;
            this.commons.elem('timing-sub').style.display = 'none'
        });
        this.timeType[1].addEventListener('click', event => {
            let prevValue = 0;
            for(let i = 1; i < this.keyTimeRow.children.length-1; i++){
                //gets the Text/html of the interval time row children
                let difference = this.commons.recordOption.intervalArray[i-1] - prevValue;
                this.keyTimeRow.children[i].children[0].textContent = difference.toFixed(4);
                prevValue = this.commons.recordOption.intervalArray[i-1];
            }
            this.commons.recordOption.isIntervalRelative = true;
            this.commons.elem('timing-sub').style.display = 'none'
        });
        this.snapToBeatSwitch.onclick = (e)=>{
            if(this.snapToBeatSwitch.classList.contains('switchon')) this.snapToBeatSwitch.classList.remove('switchon')
            else this.snapToBeatSwitch.classList.add('switchon')
        }
        this.snapToMetronomeVal.onclick = (e)=>{
            _.commons.showBox(_.commons.timingBox, e,
                ()=>_.commons.tableTrianglePointer.setAttribute('transform', 'rotate(180)'),
                ()=>_.commons.tableTrianglePointer.setAttribute('transform', 'rotate(0)'))
            _.snapRecordValuesToMetronome();
        }
        this.deleteOneIntervalRecordDataOption.addEventListener('click', event => {
            let selectedInterval = _.keyTimeRow.querySelector("td.selectedIntervalTime");
            _.deleteOneIntervalRecordData(selectedInterval);
            _.commons.showBox(_.commons.timingBox, event,
                ()=>_.commons.tableTrianglePointer.setAttribute('transform', 'rotate(180)'),
                ()=>_.commons.tableTrianglePointer.setAttribute('transform', 'rotate(0)')
            );
        });
        this.deleteAllRecordData.addEventListener('click', event => {
            let oldSongData = _.deleteAllRecordDataFunction();
            _.commons.showBox(_.commons.timingBox, event,
                ()=>_.commons.tableTrianglePointer.setAttribute('transform', 'rotate(180)'),
                ()=>_.commons.tableTrianglePointer.setAttribute('transform', 'rotate(0)')
            );
            if (!_.recordHistory.redo[_.commons.activeSoundName]) {
                _.recordHistory.redo[_.commons.activeSoundName] = []
                _.recordHistory.undo[_.commons.activeSoundName] = []
            }
            _.recordHistory.undo[_.commons.activeSoundName].push(oldSongData)
        });
    
        this.fingerRowSelectOption.onclick = e => {
            let cell = _.commons.recordOption.currentHand === 0 ? _.leftHandCell : _.rightHandCell;
            let fingerRow = _.commons.elem('finger_' + _.commons.recordOption.currentHand + "_" + _.commons.recordOption.fingerIndex);
            let fingerData = Object.values(_.commons.recordSongData[_.commons.activeSoundName])[_.commons.recordOption.currentHand][_.commons.recordOption.fingerIndex];
            let isAlreadySelected = false;
            Array.from(fingerRow.children).forEach((element, i) => {
                if([0, fingerRow.children.length-1].indexOf(i) === -1 && element.children.length) {
                    if(element.style.backgroundColor === 'wheat') {
                        isAlreadySelected = true;
                        element.style.backgroundColor = '#d9f2f8';
                    }else element.style.backgroundColor = 'wheat';
                }
            })
            if(!isAlreadySelected) {
                let recordDataEditListArray = Object.values(_.recordDataEditList)
                if(!recordDataEditListArray[0].length && !recordDataEditListArray[1].length) _.editSubPanel.style.display = 'block';
                recordDataEditListArray[_.commons.recordOption.currentHand][_.commons.recordOption.fingerIndex] = fingerData;
                //Commons.selectElementFrom([_.intervalTab, _.editIntervalContainer], [_.noteTab, _.editNoteContainer]);
                Commons.selectElementFro({tabElement: _.noteTab, container: _.editNoteContainer});
            }
            _.preEditRecordSongData = _.commons.recordSongData[_.commons.activeSoundName];
            _.editSubPanel.style.display = 'flex';
            _.editSubPanel.style.width = 'fit-content';
            _.editSubPanel.style.right = '0'
            _.commons.hideToggleableIfShown();
        }
        this.applyRecordEdit.onclick =  e => {
            let recordSongDataArray = Object.values(_.preEditRecordSongData);
            if (!_.recordHistory.undo[_.commons.activeSoundName]) {
                _.recordHistory.redo[_.commons.activeSoundName] = []
                _.recordHistory.undo[_.commons.activeSoundName] = []
            }
            _.recordHistory.undo[_.commons.activeSoundName].push(_.preEditRecordSongData)
            Object.values(_.recordDataEditList).forEach((hand, h) => {
                for(let f = 0; f < hand.length; f++) {
                    let finger = hand[f];
                    if(finger){
                        //if(!recordSongDataArray[h][f]) {
                            recordSongDataArray[h][f] = {...finger};
                            /*continue
                        }else{
                            for(let [key, val] of Object.entries(finger)){
                                let numberCount = 0
                                val.forEach((number) => {
                                    if(number) {
                                        recordSongDataArray[h][f][key][numberCount] = number;
                                        console.log(number, numberCount)
                                    }
                                    numberCount++;
                                })
                            }
                        }*/
                    }
                }
            });
            document.querySelector('#offsetIntervalsByInput').value = 0
            _.buildTableFromSongData(_.preEditRecordSongData)
            _.recordDataEditList = {left: [], right:[]}
            _.editSubPanel.style.width = '0';
            _.editSubPanel.style.right = '-30%';
            setTimeout(() => { _.editSubPanel.style.display = 'none'}, 400)
        }
        this.cancelRecordEdit.onclick = e => {
            if (JSON.stringify(_.recordDataEditList) !== JSON.stringify(_.preEditRecordSongData)) _.buildTableFromSongData(_.preEditRecordSongData)
            _.recordDataEditList = {left: [], right:[]}
            _.editSubPanel.style.width = '0';
            _.editSubPanel.style.right = '-30%';
            setTimeout(() => { _.editSubPanel.style.display = 'none'}, 400)
        }
        this.commons.elem('edits-only').onchange = e => {
            if(e.target.checked) _.commons.recordSongData[_.commons.activeSoundName] = _.buildTableFromSongData(_.recordDataEditList, true)
            else _.buildTableFromSongData(_.commons.recordSongData[_.commons.activeSoundName], true)
        }
        this.commons.elem('clone-notes').onclick = e => {
            let recordDataEditListArray = Object.values(_.recordDataEditList)
            let temp_recordSongData = JSON.parse(JSON.stringify(Object.values(_.commons.recordSongData[_.commons.activeSoundName])));
            recordDataEditListArray.forEach((hand, h) => {
                for(let f = 0; f < hand.length; f+=2){
                    if(!hand[f]) {f--; continue}
                    if (hand.length > 5) {
                        console.log('Trying to add finger to after ${f} more than 5 finger on this hand');
                        break
                    }
                    hand.splice(f+1, 0, hand[f])
                    temp_recordSongData[h].splice(f+1, 0, hand[f])
                }
            })
            //console.log(_.recordDataEditList, _.commons.recordSongData[_.commons.activeSoundName], temp_recordSongData)
            if(this.commons.elem('edits-only').checked) _.buildTableFromSongData(_.recordDataEditList, true)
            else _.buildTableFromSongData({left: temp_recordSongData[0], right: temp_recordSongData[1]}, true)
        }
        this.commons.elem('change-note').onchange = e =>{
            let relativeIndex = (e.target.selectedIndex - 6) - _.noteChangeRelativeIndex;
            _.noteChangeRelativeIndex = e.target.selectedIndex - 6
            let recordDataEditListArray = Object.values(_.recordDataEditList)
            let temp_recordSongData = Object.values(_.commons.recordSongData[_.commons.activeSoundName]);
            recordDataEditListArray.forEach((hand, h) => {
                hand.forEach((finger, f) => {
                    if(finger){
                        for(let k = 0; k < finger.k.length; k++){
                            if(finger.k[k]) {
                                if (Array.isArray(finger.k[k])){
                                    for (let kk = 0; kk < finger.k[k].length; kk++){
                                        let key = finger.k[k][kk];
                                        finger.k[k][kk] = key + relativeIndex;
                                        finger.n[k][kk] = PianoVisuals.getFreq(finger.k[k][kk])
                                        temp_recordSongData[h][f].k[k][kk] = key + relativeIndex;
                                        temp_recordSongData[h][f].n[k] = PianoVisuals.getFreq(finger.k[k][kk]);
                                    }
                                }else{
                                    let key = finger.k[k];
                                    finger.k[k] = key + relativeIndex;
                                    finger.n[k] = PianoVisuals.getFreq(finger.k[k])
                                    temp_recordSongData[h][f].k[k] = key + relativeIndex;
                                    temp_recordSongData[h][f].n[k] = PianoVisuals.getFreq(finger.k[k]);
                                }
                            }
                        }

                    }
                })
            })
            if(this.commons.elem('edits-only').checked) _.buildTableFromSongData(_.recordDataEditList, true)
            else _.buildTableFromSongData({left: temp_recordSongData[0], right: temp_recordSongData[1]}, true)
        }
        this.commons.elem('change-octave').onchange = e =>{
            let relativeMultiplier = e.target.selectedIndex - 1;
            let recordDataEditListArray = Object.values(_.recordDataEditList)
            let temp_recordSongData = Object.values(_.commons.recordSongData[_.commons.activeSoundName]);
            recordDataEditListArray.forEach((hand, h) => {
                hand.forEach((finger, f) => {
                    if(finger){
                        for(let k = 0; k < finger.k.length; k++){
                            if(finger.k[k]) {
                                if (Array.isArray(finger.k[k])){
                                    for (let kk = 0; kk < finger.k[k].length; kk++){
                                        let key = finger.k[k][kk];
                                        finger.k[k][kk] = key + (relativeMultiplier * 12);
                                        finger.n[k][kk] = PianoVisuals.getFreq(finger.k[k][kk])
                                        temp_recordSongData[h][f].k[k][kk] = key + (relativeMultiplier * 12);
                                        temp_recordSongData[h][f].n[k] = PianoVisuals.getFreq(finger.k[k][kk]);
                                    }
                                }else{
                                    let key = finger.k[k];
                                    finger.k[k] = key + (relativeMultiplier * 12);
                                    finger.n[k] = PianoVisuals.getFreq(finger.k[k])
                                    temp_recordSongData[h][f].k[k] = key + (relativeMultiplier * 12);
                                    temp_recordSongData[h][f].n[k] = PianoVisuals.getFreq(finger.k[k]);
                                }
                            }
                        }
                    }
                })
            })
            if(this.commons.elem('edits-only').checked) _.buildTableFromSongData(_.recordDataEditList, true)
            else _.buildTableFromSongData({left: temp_recordSongData[0], right: temp_recordSongData[1]}, true)
        }

        this.commons.elem('bps_apply').onclick = e => {
            projectData.variants[variantListing.activeVariantIndex].dynamicBps = _.commons.dynamicBps;
            if(projectData.variants[variantListing.activeVariantIndex].bpsApplied !== true) {
                projectData.variants[variantListing.activeVariantIndex].bpsApplied = true
                this.commons.elem('bps-playback-button').style.display = 'block'
                this.commons.elem('bps_apply').textContent = 'Unapply'
            }else {
                projectData.variants[variantListing.activeVariantIndex].bpsApplied = false
                this.commons.elem('bps-playback-button').style.display = 'none'
                this.commons.elem('bps_apply').textContent = 'Apply'
            }
            /*this.commons.elem('editModes').selectedIndex = 0
            this.commons.elem('editModes').dispatchEvent(new Event('change'))
            document.querySelector('#recordAndPlaybackControl').style.display = ''*/
        }

        this.commons.elem('bps-playback-button').onclick = e => {
            let startSvg = _.commons.elem('bps-playback-record-svg')
            let stopSvg = _.commons.elem('bps-stop-playback-svg')
            _.commons.computerStartedSinging = false
            let recalculateBpsSongData = songData => {
                let bps = _.commons.dynamicBps
                let bps_recordSongData = JSON.parse(JSON.stringify(songData));
                let lastUnmappedInterval = 0, newPreviousInterval = 0
                let intervalArray = _.commons.recordOption.intervalArray
                if(projectData.variants[variantListing.activeVariantIndex].bpsApplied) {
                    let bpsIntervalArray = intervalArray.map((value, i) => {
                        projectData.variants[variantListing.activeVariantIndex].bpsApplied = true
                        let intervalGap = value - (intervalArray[i-1] || 0)
                        let newGap = intervalGap * (bps[i] || 1)
                        newPreviousInterval = newGap + lastUnmappedInterval
                        lastUnmappedInterval = newPreviousInterval;
                        return newPreviousInterval
                    })
                    Object.values(bps_recordSongData).forEach((hand, h) => {
                        for(let f = 0; f < hand.length; f++) {
                            let finger = hand[f]
                            for(let i = 0; i < finger.i.length; i++){
                                let {index, found} = Commons.binarySearch(intervalArray, finger.i[i]);
                                if(found) finger.i[i] = bpsIntervalArray[index-1]
                            }
                        }
                    });
                }
                return bps_recordSongData
            }
            if(startSvg.style.display !== 'none'){
                let mutedRecordSongData = this.muteRecordSongData()
                _.commons.startComputerTone(recalculateBpsSongData(mutedRecordSongData), {showPianoKeyVisuals: false, soundName: _.commons.activeSoundName});
                //_.commons.dTime = _.commons.recordOption.intervalArray[_.commons.recordOption.intervalArray.length-1];
                startSvg.style.display = 'none'
                stopSvg.style.display = 'block'
            }else{
                stopSvg.style.display = 'none';
                startSvg.style.display = 'block'
            }
        }

        this.commons.elem('editModes').onchange = e => {
            let bps = _.commons.dynamicBps
            let recordOption = _.commons.recordOption
            let hand = this.commons.recordSongData[this.commons.activeSoundName].left;
            if (recordOption.currentHand === 1) hand = this.commons.recordSongData[this.commons.activeSoundName].right;
            let finger = hand[recordOption.fingerIndex];
            let fingerRow = this.commons.elem('finger_' + recordOption.currentHand + "_" + recordOption.fingerIndex);
            if (e.target.selectedIndex === 0){
                let previousMode = Commons.recordEditModes
                Commons.recordEditModes = Commons.RECORD_MODE
                for(let i = 1; i<_.keyTimeRow.children.length-1; i++){
                    if (previousMode === Commons.BPS_MODE){
                        let recordTableKeyTimeParagraph = _.keyTimeRow.children[i].querySelector('.recordTableKeyTimeParagraph')
                        recordTableKeyTimeParagraph.style.display = '';
                        let individualBpsInput = _.keyTimeRow.children[i].querySelector('input')
                        _.keyTimeRow.children[i].removeChild(individualBpsInput)
                        _.keyTimeRow.children[i].style.backgroundColor = ''
                        projectData.variants[variantListing.activeVariantIndex].dynamicBps = bps;
                    }else if (previousMode === Commons.SUSTAIN_MODE){
                        if (fingerRow.children[i].children.length){
                            fingerRow.children[i].querySelector('.keyDot').style.display = '';
                            let individualBpsInput = fingerRow.children[i].querySelector('input')
                            if (individualBpsInput) fingerRow.children[i].removeChild(individualBpsInput)
                            fingerRow.children[i].style.backgroundColor = ''
                        }
                    }else {
                        if (fingerRow.children[i].children.length){
                            fingerRow.children[i].querySelector('.keyDot').style.display = '';
                            let individualBpsInput = fingerRow.children[i].querySelector('input')
                            if (individualBpsInput) fingerRow.children[i].removeChild(individualBpsInput)
                            fingerRow.children[i].style.backgroundColor = ''
                        }
                    }
                }
                document.querySelector('#recordAndPlaybackControl').style.display = ''
                document.querySelector('#bpsToolControls').style.display = 'none'
                document.querySelector('#sustainToolControls').style.display = 'none'
                document.querySelector('#volumeToolControls').style.display = 'none'
            }else if(e.target.selectedIndex === 1){
                e.target.selectedIndex = 0
                e.target.dispatchEvent(new Event('change'))
                e.target.selectedIndex = 1
                Commons.recordEditModes = Commons.BPS_MODE
                recordOption.isRecording = false
                for(let i = 1; i<_.keyTimeRow.children.length-1; i++){
                    let individualBpsInput = document.createElement('input')
                    individualBpsInput.type = 'number'
                    individualBpsInput.value = bps[i-1]||1;
                    individualBpsInput.step = 0.125
                    individualBpsInput.max = 8;
                    individualBpsInput.min = 0.125
                    individualBpsInput.style.width = '3rem'
                    let recordTableKeyTimeParagraph = _.keyTimeRow.children[i].querySelector('.recordTableKeyTimeParagraph')
                    recordTableKeyTimeParagraph.style.display = 'none';
                    _.keyTimeRow.children[i].appendChild(individualBpsInput)
                    let factor = 0.125 * 127.5
                    let r = individualBpsInput.valueAsNumber <= 1 ? 127.5 - factor * 1/individualBpsInput.valueAsNumber : factor * individualBpsInput.valueAsNumber - 1 + 127.5
                    _.keyTimeRow.children[i].style.backgroundColor = 'rgb('+ r + ', 127.5, ' + (255 - r)+')'
                    if(!bps[i-1]) bps[i-1] = 1
                    individualBpsInput.onchange = () => {
                        if(individualBpsInput.valueAsNumber > 8) individualBpsInput.value = 8
                        else if (individualBpsInput.valueAsNumber < .125) individualBpsInput.value = .125
                        bps[i-1] = individualBpsInput.valueAsNumber;
                        let factor = 0.125 * 127.5
                        let r = individualBpsInput.valueAsNumber <= 1 ? 127.5 - factor * 1/individualBpsInput.valueAsNumber : factor * individualBpsInput.valueAsNumber - 1 + 127.5
                        _.keyTimeRow.children[i].style.backgroundColor = 'rgb('+ r + ', 127.5, ' + (255 - r)+')'
                        this.commons.elem('bps_apply').textContent = 'Apply bps'
                    }
                }
                document.querySelector('#recordAndPlaybackControl').style.display = 'none'
                document.querySelector('#bpsToolControls').style.display = ''
                document.querySelector('#sustainToolControls').style.display = 'none'
                document.querySelector('#volumeToolControls').style.display = 'none'
            }else if(e.target.selectedIndex === 2){
                e.target.selectedIndex = 0
                e.target.dispatchEvent(new Event('change'))
                e.target.selectedIndex = 2
                Commons.recordEditModes = Commons.SUSTAIN_MODE
                recordOption.isRecording = false
                for(let i = 1, j = 0; i<fingerRow.children.length-1; i++){
                    if (fingerRow.children[i].children.length){
                        let individualSusInput = document.createElement('input')
                        individualSusInput.type = 'number'
                        individualSusInput.value = finger.s[j] || .25;
                        individualSusInput.step = 0.2
                        individualSusInput.max = 6;
                        individualSusInput.min = 0.1
                        individualSusInput.style.width = '3rem'
                        fingerRow.children[i].querySelector('.keyDot').style.display = 'none';
                        fingerRow.children[i].appendChild(individualSusInput)
                        let factor = 0.1 * 127.5
                        let r = individualSusInput.valueAsNumber <= 1 ? 127.5 - factor * 1/individualSusInput.valueAsNumber : factor * individualSusInput.valueAsNumber - 1 + 127.5
                        fingerRow.children[i].style.backgroundColor = 'rgb('+ r + ', 127.5, ' + (255 - r)+')'
                        individualSusInput.onchange = () => {
                            if(individualSusInput.valueAsNumber > 6) individualSusInput.value = 6
                            else if (individualSusInput.valueAsNumber < .1) individualSusInput.value = .1
                            finger.s[j-1] = individualSusInput.valueAsNumber;
                            let factor = 0.1 * 127.5
                            let r = individualSusInput.valueAsNumber <= 1 ? 127.5 - factor * 1/individualSusInput.valueAsNumber : factor * individualSusInput.valueAsNumber - 1 + 127.5
                            fingerRow.children[i].style.backgroundColor = 'rgb('+ r + ', 127.5, ' + (255 - r)+')'
                        }
                        j++
                    }
                }
                document.querySelector('#recordAndPlaybackControl').style.display = 'none'
                document.querySelector('#bpsToolControls').style.display = 'none'
                document.querySelector('#sustainToolControls').style.display = ''
                document.querySelector('#volumeToolControls').style.display = 'none'
            }else {
                e.target.selectedIndex = 0
                e.target.dispatchEvent(new Event('change'))
                e.target.selectedIndex = 3
                Commons.recordEditModes = Commons.VOLUME_MODE
                recordOption.isRecording = false
                for(let i = 1, j = 0; i<fingerRow.children.length-1; i++){
                    if (fingerRow.children[i].children.length){
                        let individualVolInput = document.createElement('input')
                        individualVolInput.type = 'number'
                        individualVolInput.value = finger.v[j] || 0.7;
                        individualVolInput.step = 0.1
                        individualVolInput.max = 1;
                        individualVolInput.min = 0
                        individualVolInput.style.width = '3rem'
                        fingerRow.children[i].querySelector('.keyDot').style.display = 'none';
                        fingerRow.children[i].appendChild(individualVolInput)
                        let factor = 0.125 * 127.5
                        let r = individualVolInput.valueAsNumber <= 0.5 ? 127.5 - factor * 0.5/individualVolInput.valueAsNumber : factor * individualVolInput.valueAsNumber - 0.5 + 127.5
                        fingerRow.children[i].style.backgroundColor = 'rgb('+ r + ', 127.5, ' + (255 - r)+')'
                        individualVolInput.onchange = () => {
                            if(individualVolInput.valueAsNumber > 1) individualVolInput.value = 1
                            else if (individualVolInput.valueAsNumber < 0) individualVolInput.value = 0
                            finger.v[j-1] = individualVolInput.valueAsNumber;
                            let factor = 0.1 * 127.5
                            let r = individualVolInput.valueAsNumber <= 0.5 ? 127.5 - factor * 0.5/individualVolInput.valueAsNumber : factor * individualVolInput.valueAsNumber - 0.5 + 127.5
                            fingerRow.children[i].style.backgroundColor = 'rgb('+ r + ', 127.5, ' + (255 - r)+')'
                        }
                        j++
                    }
                }
                document.querySelector('#recordAndPlaybackControl').style.display = 'none'
                document.querySelector('#bpsToolControls').style.display = 'none'
                document.querySelector('#sustainToolControls').style.display = 'none'
                document.querySelector('#volumeToolControls').style.display = ''
            }
        }

        this.commons.elem('dock').onclick = e => {
            if(this.commons.elem('record-bar-container').style.position != 'absolute'){
                this.commons.elem('record-bar-container').style.position = 'absolute'
                this.commons.elem('record-bar-container').style.height = '50%'
            }else{
                this.commons.elem('record-bar-container').style.position = 'relative'
                this.commons.elem('record-bar-container').style.height = '30vh'
            }
        }

        this.fingerRowDeleteOption.onclick = e =>{
            let cell = _.commons.recordOption.currentHand === 0 ? _.leftHandCell : _.rightHandCell;
            let fingerRow = _.commons.elem('finger_' + _.commons.recordOption.currentHand + "_" + _.commons.recordOption.fingerIndex);
            Object.values(_.commons.recordSongData[_.commons.activeSoundName])[_.commons.recordOption.currentHand].splice(_.commons.recordOption.fingerIndex, 1);
            cell.removeChild(fingerRow);
            this.mutedFingers[_.commons.recordOption.currentHand].splice(_.commons.recordOption.fingerIndex, 1)
            for (let i = _.commons.recordOption.fingerIndex; i < cell.children.lengh; i++) {
                cell.children[i].id = 'finger_' + _.commons.recordOption.currentHand + "_" + i
                cell.children[i].children[0].textContent = 'Finger ' + i
            }
            _.commons.showBox(_.commons.elem('finger-row-options'), e)
        }
        
        this.fingerRowMuteOption.onclick = e =>{
            let fingerRow = _.commons.elem('finger_' + _.commons.recordOption.currentHand + "_" + _.commons.recordOption.fingerIndex);
            this.mutedFingers[_.commons.recordOption.currentHand][_.commons.recordOption.fingerIndex] = !this.mutedFingers[_.commons.recordOption.currentHand][_.commons.recordOption.fingerIndex]
            if (this.mutedFingers[_.commons.recordOption.currentHand][_.commons.recordOption.fingerIndex]) {
                this.fingerRowMuteOption.textContent = 'Unmute'
                fingerRow.style.backgroundColor = '#bbb';
            }else {
                this.fingerRowMuteOption.textContent = 'Mute'
                fingerRow.style.backgroundColor = '#d9f2f8';
            }
            _.commons.showBox(_.commons.elem('finger-row-options'), e)
        }
        
        this.metronomeSection.onclick = ()=> {
            if(_.commons.onMobileScreen) {
                if(_.metronomeSection.parentElement.style.width != "50%"){
                    _.metronomeSection.parentElement.style.width = "50%";
                }
            }
        }
    
        this.metronomeSection.querySelector('#settodefault').onclick = () => {
            let metronome = this.commons.recordOption.metronome;
            metronome.bpm = projectData.variants[variantListing.activeVariantIndex].metronome.bpm;
            metronome.beat = projectData.variants[variantListing.activeVariantIndex].metronome.beat;
            this.metronomeSection.querySelectorAll('.pseudo-tables input')[0].value = metronome.bpm;
            this.metronomeSection.querySelectorAll('.pseudo-tables input')[1].value = metronome.beat;
        }
    
        this.editSubPanelTab[0].addEventListener('click', e =>{
            //Commons.selectElementFrom([_.noteTab, _.editNoteContainer], [_.intervalTab, _.editIntervalContainer]);
            Commons.selectElementFro({tabElement: _.noteTab, container: _.editNoteContainer});
            _.commons.hideToggleableIfShown();
        });

        this.editSubPanelTab[1].addEventListener('click', e =>{
            //Commons.selectElementFrom([_.intervalTab, _.editIntervalContainer], [_.noteTab, _.editNoteContainer]);
            Commons.selectElementFro({tabElement: _.noteTab, container: _.editNoteContainer});
            _.commons.hideToggleableIfShown();
        });
        
        document.querySelector('#repeat-section button').addEventListener('click', e =>{
            let temp_recordSongData = Object.values(_.commons.recordSongData[_.commons.activeSoundName]);
            this.repeatSelectedRecordData(_.recordDataEditList, _.commons.elem('repeatNo').value, _.commons.elem('repeatOffset').value)
            _.commons.recordSongData[_.commons.activeSoundName] = _.buildTableFromSongData(_.recordDataEditList, true)
        })

        document.querySelectorAll('.hoverScrollButton').forEach((button, index) => {
            button.onmouseover = e => {
                button.style.backgroundColor = '#0007'
                button.style.opacity = '1'
                if (index === 0) _.recordTable.parentElement.scrollLeft = Math.min(0, _.recordTable.parentElement.scrollLeft-4);
                else _.recordTable.parentElement.scrollLeft+=4
            }
            button.onmouseout = e => {
                button.style.backgroundColor = 'transparent'
                button.style.opacity = '0.5'
            }
        })
    }
    
    getSubsetRecordSongData(recordSongData, delay=0) {
        const _ = this;
        let subsetRecordSongData = {};
        for( let [key, hand] of Object.entries(recordSongData)) {
            subsetRecordSongData[key] = []
            hand.forEach((finger, n) => {
                subsetRecordSongData[key][n] = {}
                for( let [k, field] of Object.entries(finger)){
                    subsetRecordSongData[key][n][k] = []
                    field.forEach(v => {
                        subsetRecordSongData[key][n][k].push(v)
                    })
                }
            })
        }
        Object.values(subsetRecordSongData).forEach(hand => {
            hand.forEach(finger => {
                let counter = 0;
                while(finger.i[counter] < _.commons.recordOption.selectedTime){
                    Object.values(finger).forEach(v => v.shift())
                }
                finger.i = finger.i.map(v => {return v-_.commons.recordOption.selectedTime/* + delay*/})
            })
        })
        return subsetRecordSongData
    }

    muteRecordSongData(){
        let playbackRecordSongData = JSON.parse(JSON.stringify(this.commons.recordSongData[this.commons.activeSoundName]))
        Object.values(playbackRecordSongData).forEach((hand, h) => {
            for(let f = hand.length-1; f >= 0; f--){
                if (this.mutedFingers[h][f]) {
                    hand.splice(f, 1) 
                }
            }
        })
        return playbackRecordSongData
    }

    redisplayRecordControl(){
        this.recordButton.style.display = 'inline';
        this.recordPlaybackButton.parentElement.style.display = '';
    }

    startRecord(withBeat) {
        if(this.commons.onMobileScreen) this.metronomeSection.parentElement.style.width = "15px";
        this.commons.recordOption.metronome.bpm = this.metronomeSection.querySelectorAll('.pseudo-tables input')[0].value;
        this.commons.recordOption.metronome.beat = this.metronomeSection.querySelectorAll('.pseudo-tables input')[1].value;
        this.commons.recordOption.fingerDataIndexes = [[0,0,0,0,0],[0,0,0,0,0]];
        this.commons.recordOption.isRecording = true;
        if(this.commons.elem('finger_0_0') || this.commons.elem('finger_1_0')){
            if(!withBeat){
                let startPlaybackReturnData = {}
                if (document.querySelector('#record-button + select').selectedIndex === 0) {
                    this.commons.recordOption.recordStartTime = this.commons.audioCtx.currentTime;
                    this.commons.dTime = this.commons.recordOption.intervalArray[this.commons.recordOption.intervalArray.length-1] || 0;
                    if(!isNaN(this.commons.dTime)) startPlaybackReturnData = this.commons.startComputerTone(this.commons.recordSongData[this.commons.activeSoundName], {soundName: this.commons.activeSoundName});
                    this.commons.recordOption.selectedTime = 0
                }else {
                    this.commons.recordOption.recordStartTime = this.commons.audioCtx.currentTime - this.commons.recordOption.selectedTime;
                    this.commons.dTime = this.commons.recordOption.intervalArray[this.commons.recordOption.intervalArray.length-1] - this.commons.recordOption.selectedTime || 0;
                    if(!isNaN(this.commons.dTime)) {
                        let mutedRecordSongData = this.muteRecordSongData()
                        let subsetRecordSongData = this.getSubsetRecordSongData(mutedRecordSongData, 60/this.commons.recordOption.metronome.bpm);
                        startPlaybackReturnData = this.commons.startComputerTone(subsetRecordSongData, {preliminary: false, playingPartial: true, soundName: this.commons.activeSoundName});
                    }
                }
                if(document.querySelector("input[name=with_metro]").checked){
                    this.commons.recordOption.metronome.fillMetronomeWithData(this.commons.recordOption.metronome.beat);
                    for(let i = 0; i< this.commons.recordOption.metronome.beat; i++){
                        let newDiv = document.createElement('div');
                        this.commons.metroIndicator.appendChild(newDiv);
                    }
                    let metroClickStartIndex = ((this.commons.recordOption.selectedTime - 0) /(60/this.commons.recordOption.metronome.bpm)) % this.commons.recordOption.metronome.beat
                    this.commons.metroIndicator.children[Math.floor(metroClickStartIndex)].classList.add('current-step');
                    this.startMovingIndicator();
                    this.commons.recordOption.metronome.osc = this.startMetronome(this.commons.recordOption.metronome.metronomeData, startPlaybackReturnData.startWhen);
                }
                Commons.appState = Commons.RECORDING_STATE;
            }
        }else{
            this.commons.triggerGuideModal({title:'Alert', message:'You have to at least add a finger to any hand(left or right).'},{
                content: ['Add Left finger', 'Add Right finger', 'Cancel'],
                triggerNext:[
                    ()=>{this.addNewFinger(true); this.startRecord(withBeat); this.commons.resetModalElements()},
                    ()=>{this.addNewFinger(); this.startRecord(withBeat); this.commons.resetModalElements()},
                    ()=>{this.commons.resetModalElements()}
                ]
            });
        }
    }
    
    stopRecordButton() {
        if(this.commons.recordOption.isRecording){
            if(this.commons.recordOption.metronome.osc){
                this.commons.recordOption.metronome.osc.frequency.cancelScheduledValues(this.commons.audioCtx.currentTime);
                this.commons.recordOption.metronome.osc.stop(this.commons.audioCtx.currentTime)
            }
            Commons.appState = Commons.NULL_STATE;
            for(let i=0; i<this.timeStampMetronome.length; i++)
                window.cancelAnimationFrame(this.timeStampMetronome[i]);
            //this.commons.stopComputerTone()
            this.commons.computerStartedSinging = false
            if(this.tips.suggestToIncreaseStepDivisor > 2){
                this.commons.triggerGuideModal({title: 'Tips', message: '<p>If you need timeline values to be snapped to more accurately, try increasing '+
                    'step divisor before you record</p>'},
                    {
                        content: ['Ok'],
                        triggerNext: [()=>{
                            Commons.addClassTo([this.commons.elem('subIntervalInput')],'.emphasized-element');
                            this.commons.resetModalElements();
                            this.tips.suggestToIncreaseStepDivisor -= 20
                        }]
                    }
                );
            }
        }
    }
    
    startMovingIndicator(commonInterval){
        const _ = this;
        let start = Math.max((this.commons.recordOption.selectedTime + 0.1), 0)*1000;
        let lastTime = 0;
        let t = (1000*60/_.commons.recordOption.metronome.bpm), lag = 0, shouldreassignStart = true;
        let howManyMetronomeClicks = _.commons.recordOption.selectedTime*1000 / t
        let startLag = (howManyMetronomeClicks - Math.floor(howManyMetronomeClicks)) * t
        function looper(timeStamp){
            if (shouldreassignStart) start = timeStamp-startLag;
            shouldreassignStart = false
            let elapsed = timeStamp - start;
            if(elapsed - lastTime >= t - lag){
                lag = elapsed - lastTime - t;
                let currentDot = document.querySelector('div#metro-indicator .current-step');
                currentDot.classList.remove('current-step');
                if (_.commons.metroIndicator.lastElementChild == currentDot){
                    _.commons.metroIndicator.firstElementChild.classList.add('current-step');
                } else {
                    currentDot.nextElementSibling.classList.add('current-step');
                }
                lastTime = elapsed - lag;
            }
            let timeStampM = window.requestAnimationFrame(looper);
            _.timeStampMetronome.push(timeStampM);
        }
        let timeStampM = window.requestAnimationFrame(looper);
        _.timeStampMetronome.push(timeStampM);
    }
    
    addNewFinger(left){
        if(Commons.appState == Commons.RECORDING_STATE){
            console.log('Stop recording first');
            //return
        }
        let finger = {i : [], n : [], k : [], s: [], v: []};
        let fingerTableRow = document.createElement('tr');
        let tableDataForFinger = document.createElement('td');
        let query = document.querySelector('td.selectedFinger');
        if(query != null) query.className = '';
        tableDataForFinger.className = 'selectedFinger';
    
        let fingerRowDropdownIcon = this.createSvg(
            {width: "1rem", height: "1rem", "class":"triangle non-interactive", viewBox: "0 0 448 512", callback: event => {
                if(Commons.recordEditModes === Commons.RECORD_MODE){
                    this.onSelectFinger(fingerTableRow);
                    this.commons.showBox(this.commons.elem('finger-row-options'), event);
                    if (this.mutedFingers[this.commons.recordOption.currentHand][this.commons.recordOption.fingerIndex]) this.fingerRowMuteOption.textContent = 'Unmute'
                    else this.fingerRowMuteOption.textContent = 'Mute'
                }
            }},
            {d: "M0,0 l224,256 l224,-256", stroke: "#cc0000", strokeWidth: "1"}
        );
        fingerRowDropdownIcon.style.visibility = 'hidden';
        tableDataForFinger.onmouseover = () => {fingerRowDropdownIcon.style.visibility = 'visible';}
        tableDataForFinger.onmouseout = () => {fingerRowDropdownIcon.style.visibility = 'hidden';}
        let deleteFingerRowButtonSvg = this.createSvg(
            {width: "1rem", height: "1rem", "class":"", viewBox: "0 0 448 512"},
            {d: "M268 416h24a12 12 0 0 0 12-12V188a12 12 0 0 0-12-12h-24a12 12 0 0 0-12 12v216a12 12 0 0 0 12 12zM432 80h-82.41l-34-56.7A48 48 0 0 0 274.41 0"+
            "H173.59a48 48 0 0 0-41.16 23.3L98.41 80H16A16 16 0 0 0 0 96v16a16 16 0 0 0 16 16h16v336a48 48 0 0 0 48 48h288a48 48 0 0 0 48-48V128h16a16 16 0 0 0 16-16"+
            "V96a16 16 0 0 0-16-16zM171.84 50.91A6 6 0 0 1 177 48h94a6 6 0 0 1 5.15 2.91L293.61 80H154.39zM368 464H80V128h288z"+
            "m-212-48h24a12 12 0 0 0 12-12V188a12 12 0 0 0-12-12h-24a12 12 0 0 0-12 12v216a12 12 0 0 0 12 12z", stroke: "#cc0000", strokeWidth: "1"}
        );
        deleteFingerRowButtonSvg.style.visibility = 'hidden';
        let tableDataForNote = document.createElement('td');
    
        let cell = this.leftHandCell;
        let currentHand = 0;
        let songDataHand = this.commons.recordSongData[this.commons.activeSoundName].left;
        if (!left){
            cell = this.rightHandCell;
            currentHand = 1;
            songDataHand = this.commons.recordSongData[this.commons.activeSoundName].right;
        }
        this.commons.recordOption.currentHand = currentHand;
        this.commons.recordOption.fingerIndex =  cell.childElementCount;
        tableDataForFinger.appendChild(document.createTextNode("Finger " + (cell.childElementCount+1)));
        tableDataForFinger.appendChild(fingerRowDropdownIcon);
        fingerTableRow.appendChild(tableDataForFinger);
        fingerTableRow.appendChild(tableDataForNote);
        fingerTableRow.id = "finger_"+ currentHand+ "_" + cell.childElementCount;
        this.commons.recordOption.fingerIndex = cell.childElementCount;
        this.mutedFingers[currentHand].push(false)
    
        cell.appendChild(fingerTableRow);
        songDataHand.push(finger);
        this.commons.recordOption.fingerSelected = true;
        
        tableDataForFinger.onclick = event =>{
            if (Commons.recordEditModes === Commons.RECORD_MODE) this.onSelectFinger(fingerTableRow);
        }
        for (let i=0; i < this.commons.recordOption.intervalArray.length; i++){
            let td = document.createElement('td');
            let clickFn = e=>{
                if (Commons.recordEditModes === Commons.RECORD_MODE) {
                    this.onClickEmptyCell(td, e)
                    td.removeEventListener('click', clickFn);
                    /*td.onclick = () => {
                        if (Commons.recordEditModes === Commons.RECORD_MODE) {
                            let query = document.querySelector("td.selectedDataCell");
                            if (query != null) query.classList.remove('selectedDataCell');
                            td.classList.add("selectedDataCell");
                        }
                    }*/
                }
            }
            td.addEventListener('click', clickFn);
            td.classList.add('emptyCell');
            fingerTableRow.insertBefore(td, tableDataForNote);
        }
    }
    
    onSelectFinger(target){
        let selectedFinger = document.querySelector('td.selectedFinger');
        if (selectedFinger) selectedFinger.className = '';
        target.children[0].classList.add('selectedFinger');
        let idSplit = target.id.split('_');
        if(idSplit[0].indexOf('finger') != -1){
            this.commons.recordOption.currentHand = parseInt(idSplit[1]);
            this.commons.recordOption.fingerIndex = parseInt(idSplit[2]);
            this.commons.recordOption.fingerSelected = true;
        }
    }
    
    addFingerTableData({i, n, k}){
        let radius = .1, recordOption = this.commons.recordOption;
        let fingerRow = this.commons.elem('finger_' + recordOption.currentHand + "_" + recordOption.fingerIndex);
        
        let fingerDataCell = document.createElement('td');
        let newFilledCellIndex = recordOption.filledFingerCellIndexes[recordOption.currentHand][recordOption.fingerIndex]++;
        fingerDataCell.classList.add('cell_'+ newFilledCellIndex);
        fingerDataCell.onclick = event => {
            if (Commons.recordEditModes === Commons.RECORD_MODE) {
                let query = document.querySelector("td.selectedDataCell");
                if (query != null) query.classList.remove('selectedDataCell');
                fingerDataCell.classList.add("selectedDataCell");
                this.onSelectFinger(fingerRow)
            }
        }
        fingerDataCell.onmouseover = e => {
            if (Commons.recordEditModes === Commons.RECORD_MODE) this.onDataCellHovered(fingerDataCell, 'visible', '1');
        }
        fingerDataCell.onmouseout = e => {
            if (Commons.recordEditModes === Commons.RECORD_MODE) this.onDataCellHovered(fingerDataCell, 'hidden', '0');
        }
    
        let checkForFreeFinger = searchIndex => {
            let fingerIndex = 0;
            while(fingerIndex <=4){
                let fr = this.commons.elem('finger_' + recordOption.currentHand + "_" + fingerIndex);
                if(fr === undefined || fr == null) {return null;}
                if(fr.children[searchIndex] && !fr.children[searchIndex].children.length){ return fr};
                fingerIndex++;
            }
        }

        let padFingerRowWithEmptyCells = (fingerRow, index) => {
            for (let i = 0; i< 2; i++){
                for(let j = 0; j < 5; j++){
                    let fr = this.commons.elem('finger_' + i + "_" + j);
                    if (fr === undefined || fr === null) break;
                    if (fr == fingerRow) continue;
                    let td = document.createElement('td');
                    let clickFn = e=>{
                        if (Commons.recordEditModes === Commons.RECORD_MODE) {
                            if (td.classList.contains('emptyCell') && td.children.length) {
                                td.classList.remove('emptyCell');
                            }else {
                                this.onClickEmptyCell(td, e)
                            }
                            td.removeEventListener('click', clickFn);
                            td.onclick = () => {
                                let query = document.querySelector("td.selectedDataCell");
                                if (query != null) query.classList.remove('selectedDataCell');
                                td.classList.add("selectedDataCell");
                                let clickedFingerRow = e.target;
                                while(clickedFingerRow.tagName !== 'TR') clickedFingerRow = clickedFingerRow.parentElement;
                                this.onSelectFinger(clickedFingerRow)
                            }
                        }
                    }
                    td.addEventListener('click', clickFn);
                    td.classList.add('emptyCell');
                    fr.insertBefore(td, fr.children[index]);
                }
            }
        }
        
        let search = Commons.binarySearch(recordOption.intervalArray, i);
        if(search.found){
            let td = fingerRow.children[search.index];
            if(td.children.length === 0){
                let key = []
                if (Array.isArray(k)) key = k.map(key => Commons.notekeys[(key+36)%12].note)
                else key = Commons.notekeys[(k+36)%12].note
                fingerRow.children[search.index].appendChild(this.createParagraph(key, 'keyDot'));
                //fingerRow.children[search.index].appendChild(this.createCellDataContainer(k));
                let fingerDataCell = fingerRow.children[search.index];
                fingerDataCell.onmouseover = e => {
                    this.onDataCellHovered(fingerDataCell, 'visible', '1');
                }
                fingerDataCell.onmouseout = e => {
                    this.onDataCellHovered(fingerDataCell, 'hidden', '0');
                }
                fingerDataCell.onclick = () => {
                    let query = document.querySelector("td.selectedDataCell");
                    if (query != null) query.classList.remove('selectedDataCell');
                    td.classList.add("selectedDataCell");
                    this.onSelectFinger(fingerRow)
                }
            }
            else{
                //create a new finger when you don't have a place to put the new data.
                let freeFingerRow = checkForFreeFinger(search.index);
                if (recordOption.fingerIndex <= 4){
                    if (freeFingerRow === null){
                        freeFingerRow = this.commons.elem('finger_' + recordOption.currentHand + "_" + recordOption.fingerIndex);
                        let key = []
                        if (Array.isArray(k)) key = k.map(key => Commons.notekeys[(key+36)%12].note)
                        else key = Commons.notekeys[(k+36)%12].note
                        freeFingerRow.children[search.index].appendChild(this.createParagraph(key, 'keyDot'));
                        //freeFingerRow.children[search.index].appendChild(this.createCellDataContainer(k));
                        this.onSelectFinger(fingerRow);
                    }else{
                        let key = []
                        if (Array.isArray(k)) key = k.map(key => Commons.notekeys[(key+36)%12].note)
                        else key = Commons.notekeys[(k+36)%12].note
                        freeFingerRow.children[search.index].appendChild(this.createParagraph(key, 'keyDot'));
                        //freeFingerRow.children[search.index].appendChild(this.createCellDataContainer(k));
                        this.onSelectFinger(fingerRow);
                    }
                    let fingerDataCell =  freeFingerRow.children[search.index]
                    fingerDataCell.onmouseover = e => {
                        this.onDataCellHovered(fingerDataCell, 'visible', '1');
                    }
                    fingerDataCell.onmouseout = e => {
                        this.onDataCellHovered(fingerDataCell, 'hidden', '0');
                    }
                }
                else{
                    this.commons.triggerGuideModal({title:'Alert', message: 'You can only add five finger.'},{
                        content: ['Right'],
                        triggerNext:[()=>{this.commons.resetModalElements()}]
                    });
                }
            }
            Commons.addClassTo([this.keyTimeRow.children[search.index]], "td.selectedIntervalTime");
        }else{
            this.createIntervalCell(i, this.keyTimeRow.children[search.index+1], search.index, false);
            //console.log(recordOption.intervalArray, i, search.index)
            recordOption.intervalArray.splice(search.index, 0, i);
    
            let key = []
            if (Array.isArray(k)) key = k.map(key => Commons.notekeys[(key+36)%12].note)
            else key = Commons.notekeys[(k+36)%12].note
            fingerDataCell.appendChild(this.createParagraph(key, 'keyDot'));
            //fingerDataCell.appendChild(this.createCellDataContainer(k));
            let theNode = fingerRow.children[search.index+1];
            fingerRow.insertBefore(fingerDataCell, theNode);
        
            //update rest of table
            padFingerRowWithEmptyCells(fingerRow, search.index+1);
            Commons.addClassTo([this.keyTimeRow.children[search.index+1]], "td.selectedIntervalTime");
        }
        
        if ((this.keyTimeRow.children.length * 60)+90 > this.recordTable.clientWidth*0.75){
            let nWidth = this.recordTable.offsetWidth + 70;
            this.recordTable.style.width = nWidth + 'px';
        }
        return fingerDataCell;
    }
    
    onDataCellHovered(parent, visibility, opacity){
        if(this.dataCellDataContainer.parentElement) {
            this.dataCellDataContainer.parentElement.style.contentVisibility = visibility === 'visible' ? 'visible' : 'auto';
            this.dataCellDataContainer.parentElement.removeChild(this.dataCellDataContainer)
        }
        parent.appendChild(this.dataCellDataContainer)
        this.dataCellDataContainer.style.visibility = visibility;
        this.dataCellDataContainer.style.opacity = opacity;
        this.dataCellDataContainer.style.transform = 'translate(-10px, -50%)'
    }
    
    doEditUpdate(k, sweepK){
        let fingerRow = this.commons.elem('finger_' + this.commons.recordOption.currentHand + "_" + this.commons.recordOption.fingerIndex);
        fingerRow.children[this.commons.recordOption.selectedDataCell]
        .querySelector('.keyDot').innerHTML = sweepK ? '<span>' + sweepK + '</span>' + Commons.notekeys[(k+36)%12].note : Commons.notekeys[(k+36)%12].note;
    }
    
    correctUI(i, correctInterval=true){
        this.keyTimeRow.children[i+1].children[0].textContent = this.commons.recordOption.intervalArray[i].toFixed(4);
        if (!correctInterval) {
            for(let j = 0; j < Math.max(this.leftHandCell.children.length, this.rightHandCell.children.length); j++){
                if(this.leftHandCell.children[j]) {
                    if (this.leftHandCell.children[j].children[i].children.length) this.leftHandCell.children[j].removeChild(this.leftHandCell.children[j].children[i+1]);
                    else this.leftHandCell.children[j].removeChild(this.leftHandCell.children[j].children[i]);
                }
                if(this.rightHandCell.children[j]) {
                    if (this.rightHandCell.children[j].children[i].children.length) this.rightHandCell.children[j].removeChild(this.rightHandCell.children[j].children[i+1]);
                    else this.rightHandCell.children[j].removeChild(this.rightHandCell.children[j].children[i]);
                }
            }
            this.keyTimeRow.removeChild(this.keyTimeRow.children[i+1]);
        }
    }
    
    addKeyDot(cell){
        let c = cell || this.commons.elem('finger_'+recordOption.currentHand+ '_'+ this.commons.recordOption.fingerIndex).children[this.commons.recordOption.selectedDataCell];
        c.appendChild(this.createParagraph('', 'keyDot'));
        c.appendChild(this.createSvg());
    }
    
    createCellDataContainer(k){
        const _ = this;
        let container = document.createElement('div');
        container.classList.add('dataCellDataContainer');
        let key = document.createElement('p');
        key.style.width = '60px';
        key.style.display = "inline";
        key.style.margin = '.1rem';
        //key.appendChild(document.createTextNode(Commons.notekeys[(k+36)%12] ? Commons.notekeys[(k+36)%12].note : ''));
        //container.appendChild(key);
        //add delete icon
        let delete_icon = this.createSvg(
            {width: '1em', height:'1em', style: "position:relative; float: right; display: inline; margin: .1rem", viewBox: "0 0 448 512"},
            {d: "M268 416h24a12 12 0 0 0 12-12V188a12 12 0 0 0-12-12h-24a12 12 0 0 0-12 12v216a12 12 0 0 0 12 12zM432 80h-82.41l-34-56.7A48 48 0 0 0 274.41 0"+
            "H173.59a48 48 0 0 0-41.16 23.3L98.41 80H16A16 16 0 0 0 0 96v16a16 16 0 0 0 16 16h16v336a48 48 0 0 0 48 48h288a48 48 0 0 0 48-48V128h16a16 16 0 0 0 16-16"+
            "V96a16 16 0 0 0-16-16zM171.84 50.91A6 6 0 0 1 177 48h94a6 6 0 0 1 5.15 2.91L293.61 80H154.39zM368 464H80V128h288z"+
            "m-212-48h24a12 12 0 0 0 12-12V188a12 12 0 0 0-12-12h-24a12 12 0 0 0-12 12v216a12 12 0 0 0 12 12z"}
        );
        delete_icon.onclick = event => {
            let paramData = _.removeFingerData({ev: event});
            let selectedIntervalCell = _.keyTimeRow.querySelector("td.selectedIntervalTime");
            _.commons.hideToggleableIfShown();
            _.commons.recordOption.listeningForManualInsertion = false;
            event.stopPropagation();
        };
        container.appendChild(delete_icon);
        //add edit icon
        let edit_icon = _.createSvg(
            {width: '1em', height:'1em', style: "position:relative; float: right; display: inline; margin: .1rem", viewBox: "0 0 576 512"},
            {d: 'M402.3 344.9l32-32c5-5 13.7-1.5 13.7 5.7V464c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V112c0-26.5 21.5-48 48-48h273.5'+
            'c7.1 0 10.7 8.6 5.7 13.7l-32 32c-1.5 1.5-3.5 2.3-5.7 2.3H48v352h352V350.5c0-2.1.8-4.1 2.3-5.6zm156.6-201.8L296.3 405.7l-90.4 10'+
            'c-26.2 2.9-48.5-19.2-45.6-45.6l10-90.4L432.9 17.1c22.9-22.9 59.9-22.9 82.7 0l43.2 43.2c22.9 22.9 22.9 60 .1 82.8zM460.1 174'+
            'L402 115.9 216.2 301.8l-7.3 65.3 65.3-7.3L460.1 174zm64.8-79.7l-43.2-43.2c-4.1-4.1-10.8-4.1-14.8 0L436 82l58.1 58.1 30.9-30.9c4-4.2 4-10.8-.1-14.9z'
        })
        container.appendChild(edit_icon);
        edit_icon.onclick = (e) => {
            let toast = _.commons.elem('toast');
            let td = e.target;
            while(td.tagName !== 'TD') td = td.parentElement;
            _.onSelectFinger(td.parentElement)
            _.commons.showBox(toast, e);
            _.commons.recordOption.listeningForManualInsertion = true;
            let query = document.querySelector("td.selectedDataCell");
            if (query != null) query.classList.remove('selectedDataCell');
            td.classList.add("selectedDataCell");
            _.commons.recordOption.selectedDataCell = Array.from(td.parentElement.children).indexOf(td);
            let hand = _.commons.recordSongData[_.commons.activeSoundName].left;
            if(_.commons.recordOption.currentHand === 1) hand = _.commons.recordSongData[_.commons.activeSoundName].right;
            let {index, found} = Commons.binarySearch(hand[_.commons.recordOption.fingerIndex].i, _.commons.recordOption.intervalArray[_.commons.recordOption.selectedDataCell-1]);
            if (found) _.commons.recordOption.songDataIndex = index-1;
        }
        //add sweep key edit icon
        let sweepEdit_icon = _.createSvg(
            {width: '1em', height:'1em', style: "position:relative; float: right; display: inline; margin: .1rem", viewBox: "0 0 576 512"},
            {d: 'M402.3 344.9l32-32c5-5 13.7-1.5 13.7 5.7V464c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V112c0-26.5 21.5-48 48-48h273.5'+
            'c7.1 0 10.7 8.6 5.7 13.7l-32 32c-1.5 1.5-3.5 2.3-5.7 2.3H48v352h352V350.5c0-2.1.8-4.1 2.3-5.6zm156.6-201.8L296.3 405.7l-90.4 10'+
            'c-26.2 2.9-48.5-19.2-45.6-45.6l10-90.4L432.9 17.1c22.9-22.9 59.9-22.9 82.7 0l43.2 43.2c22.9 22.9 22.9 60 .1 82.8z'
        })
        container.appendChild(sweepEdit_icon);
        sweepEdit_icon.onclick = (e) => {
            let toast = _.commons.elem('toast');
            let td = e.target;
            while(td.tagName !== 'TD') td = td.parentElement;
            _.onSelectFinger(td.parentElement)
            _.commons.showBox(toast, e);
            _.commons.recordOption.listeningForManualInsertion = true;
            _.commons.recordOption.listeningForSweepFreq = true;
            let query = document.querySelector("td.selectedDataCell");
            if (query != null) query.classList.remove('selectedDataCell');
            td.classList.add("selectedDataCell");
            _.commons.recordOption.selectedDataCell = Array.from(td.parentElement.children).indexOf(td);
            let hand = _.commons.recordSongData[_.commons.activeSoundName].left;
            if(_.commons.recordOption.currentHand === 1) hand = _.commons.recordSongData[_.commons.activeSoundName].right;
            let {index, found} = Commons.binarySearch(hand[_.commons.recordOption.fingerIndex].i, _.commons.recordOption.intervalArray[_.commons.recordOption.selectedDataCell-1]);
            if (found) _.commons.recordOption.songDataIndex = index-1;
        }
        //add createNext button
        let createNext_icon = this.createSvg(
            {width: '1em', height:'1em', style: "position:relative; float: right; display: inline; margin: .1rem", viewBox: "0 0 576 512"},
            {d: 'M268,12 v488 h40 v-488 z m-250,224 h540 v40 h-540 z'}
        );
        container.appendChild(createNext_icon);
        createNext_icon.onclick = e=>{
            let toast = _.commons.elem('toast');
            _.createNext({td: e.target, i: null, n: 440, k: -3, s: 2, v: 0.7});
            _.commons.showBox(toast, e);
            _.commons.recordOption.listeningForManualInsertion = true;
            e.stopPropagation();
        }
        return container;
    }
    
    createSvg(svgOpt, pathOpt){
        let defaultSvgOpt = {viewBox: "0 0 12 12", width: "12", height: "12", class: "svg_tableDataOptions", style: "position:absolute; top:2px; right:0;", callback: event => {
            let td = svg.parentElement;
            let tr = td.parentElement;
            this.onSelectFinger(tr);
            let arr = Array.from(tr.children);
            this.commons.recordOption.selectedDataCell = arr.indexOf(td) - 1;
            td.classList.remove('selectedDataCell');
            this.commons.showBox(this.commons.elem('finger-row-options'), event);
        }}
        let defaultPathOpt = {d: "M0,0 h12 l-6,12 z", fill: "black", stroke: "rgb(250, 50, 50)", strokeWidth: "1"}
        svgOpt = Object.assign(defaultSvgOpt, svgOpt)
        pathOpt = Object.assign(defaultPathOpt, pathOpt)
        let svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.className.baseVal= svgOpt.class;
        svg.setAttribute("viewBox", svgOpt.viewBox || "0 0 12 12");
        svg.setAttribute("width", svgOpt.width);
        svg.setAttribute("height", svgOpt.height);
        svg.setAttribute("style", svgOpt.style);
    
        let path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", pathOpt.d);
        path.setAttribute("fill", pathOpt.fill);
        path.setAttribute("stroke", pathOpt.stroke);
        path.setAttribute("stroke-width", pathOpt.strokeWidth);
        svg.appendChild(path);
    
        svg.onclick = svgOpt.callback;
        return svg;
    }
    
    removeFingerData({ev, dataCell}){
        let td = dataCell;
        if (!dataCell) td = ev.target;
        let recordOption = this.commons.recordOption;
        while(td.tagName !== 'TD') td = td.parentElement;
        td.onmouseover = ()=>{};
        td.onmouseout = ()=>{};
        this.onSelectFinger(td.parentElement);
        recordOption.selectedDataCell = Array.from(td.parentElement.children).indexOf(td);
    
        let hand = this.commons.recordSongData[this.commons.activeSoundName].left;
        if(recordOption.currentHand === 1) hand = this.commons.recordSongData[this.commons.activeSoundName].right;
        let {index, found} = Commons.binarySearch(hand[recordOption.fingerIndex].i, recordOption.intervalArray[recordOption.selectedDataCell-1]);
        let paramData = {
            i: hand[recordOption.fingerIndex].i[index],
            n: hand[recordOption.fingerIndex].n[index],
            k: hand[recordOption.fingerIndex].k[index],
            s: hand[recordOption.fingerIndex].s[index],
            v: hand[recordOption.fingerIndex].v[index]
        };
        td.classList.remove('selectedDataCell');
    
        let oldChild = td.querySelector('.dataCellDataContainer') ? td.removeChild(td.querySelector('.dataCellDataContainer')) : null;
        for(let i = td.children.length-1; i >= 0; i--){
            oldChild = td.removeChild(td.children[i]);
        }
        Object.values(hand[recordOption.fingerIndex]).forEach(val => {
            val.splice(index-1, 1);
        });
        td.classList.add('emptyCell');
        let clickFn = e=>{
            this.onClickEmptyCell(td, e)
            td.removeEventListener('click', clickFn);
            td.onclick = () => {
                let query = document.querySelector("td.selectedDataCell");
                if (query != null) query.classList.remove('selectedDataCell');
                td.classList.add("selectedDataCell");
                this.onSelectFinger(td.parentElement)
            }
        }
        td.addEventListener('click', clickFn);
        if (ev) ev.stopPropagation();
        return paramData;
    }
    
    createNext({td, i, n, k, s, v}){
        let recordOption = this.commons.recordOption;
        while(td.tagName !== 'TD') td = td.parentElement;
        this.onSelectFinger(td.parentElement);
        recordOption.selectedDataCell = Array.from(td.parentElement.children).indexOf(td);
        td.querySelector('.dataCellDataContainer').style.visibility = 'hidden'
    
        let thisInterval = recordOption.intervalArray[recordOption.selectedDataCell-1],
        nextInterval = recordOption.intervalArray[recordOption.selectedDataCell] ;
        let newTime = nextInterval ? (thisInterval + nextInterval) / 2 : 2*thisInterval - recordOption.intervalArray[recordOption.selectedDataCell-2];
        let hand = this.commons.recordSongData[this.commons.activeSoundName].left;
        if(recordOption.currentHand === 1) hand = this.commons.recordSongData[this.commons.activeSoundName].right;
        let {index, found} = Commons.binarySearch(hand[recordOption.fingerIndex].i, thisInterval);
        if (found) recordOption.songDataIndex = index;
        hand[recordOption.fingerIndex].i.splice(index, 0, i || newTime);
        hand[recordOption.fingerIndex].n.splice(index, 0, n);
        hand[recordOption.fingerIndex].k.splice(index, 0, k);
        hand[recordOption.fingerIndex].s.splice(index, 0, s);
        hand[recordOption.fingerIndex].v.splice(index, 0, v);
        recordOption.intervalArray.splice(recordOption.selectedDataCell, 0, i || newTime);
        this.createIntervalCell(i || newTime, this.keyTimeRow.children[recordOption.selectedDataCell+1], recordOption.selectedDataCell);
        for (let i = 0; i< 2; i++){
            for(let j = 0; j < 5; j++){
                let fr =this.commons.elem('finger_' + i + "_" + j);
                if (fr === undefined || fr === null)
                    break;
                let td = document.createElement('td');
                td.classList.add('emptyCell');
                let clickFn = e=>{
                    if (Commons.recordEditModes === Commons.RECORD_MODE) {
                        this.onClickEmptyCell(td, e)
                        td.removeEventListener('click', clickFn);
                        td.onclick = () => {
                            let query = document.querySelector("td.selectedDataCell");
                            if (query != null) query.classList.remove('selectedDataCell');
                            td.classList.add("selectedDataCell");
                            this.onSelectFinger(td.parentElement)
                        }
                    }
                }
                
                if (!(i === recordOption.currentHand && j === recordOption.fingerIndex)) {
                    td.addEventListener('click', clickFn);
                }else{
                    td.onclick = () => {
                        if (Commons.recordEditModes === Commons.RECORD_MODE) {
                            let query = document.querySelector("td.selectedDataCell");
                            if (query != null) query.classList.remove('selectedDataCell');
                            td.classList.add("selectedDataCell");
                            this.onSelectFinger(td.parentElement)
                        }
                    }
                }
                fr.insertBefore(td, fr.children[recordOption.selectedDataCell+1]);
            }
        }
        let newTd = td.nextElementSibling;
        newTd.appendChild(this.createParagraph(Commons.notekeys[(k+36)%12].note, 'keyDot'));
        //newTd.appendChild(this.createCellDataContainer(0));
        newTd.onmouseover = e => {
            if (Commons.recordEditModes === Commons.RECORD_MODE) this.onDataCellHovered(newTd, 'visible', '1');
        }
        newTd.onmouseout = e => {
            if (Commons.recordEditModes === Commons.RECORD_MODE) this.onDataCellHovered(newTd, 'hidden', '0');
        }
        let query = document.querySelector("td.selectedDataCell");
        if (query != null) query.classList.remove('selectedDataCell');
        newTd.classList.add("selectedDataCell");
        recordOption.selectedDataCell = Array.from(td.parentElement.children).indexOf(newTd);
    
        if ((this.keyTimeRow.children.length * 60)+90 > this.recordTable.clientWidth*0.75){
            let nWidth = this.recordTable.clientWidth + 70;
            this.recordTable.style.width = nWidth + 'px';
        }
    }
    
    createIntervalCell(content, beforeNode, index, scroll=true){
        const _ = this
        let timeCell = document.createElement("td");
        if(!this.commons.recordOption.isIntervalRelative)
            timeCell.appendChild(this.createParagraph(content.toFixed(4)));
        else{
            let difference = content - this.commons.recordOption.intervalArray[index];
            timeCell.appendChild(this.createParagraph(difference.toFixed(4)));
        }
        this.keyTimeRow.insertBefore(timeCell, beforeNode);
        if (timeCell.offsetLeft > screen.width/2) {}
        if(scroll) this.playbackFollowIndicator(index, 0)
        
        let subIntervalDivisor = document.querySelector('#subIntervalInput').valueAsNumber
        timeCell.ondblclick = event => {
            if(Commons.recordEditModes === Commons.RECORD_MODE){
                let index = Array.from(timeCell.parentElement.children).indexOf(timeCell)-1;
                _.commons.recordOption.selectedIntervalIndex = index;
                let query = document.querySelector('td.selectedIntervalTime');
                if(query != null) query.className = '';
                timeCell.className = 'selectedIntervalTime';
                _.commons.recordOption.selectedTime = content;
    
                //Commons.selectElementFrom([_.noteTab, _.editNoteContainer], [_.intervalTab, _.editIntervalContainer]);
                Commons.selectElementFro({tabElement: _.intervalTab, container: _.editIntervalContainer});
                _.preEditRecordSongData = _.commons.recordSongData[_.commons.activeSoundName];
                _.preEditIntervalArray = [..._.commons.recordOption.intervalArray]
                _.recordDataEditList = JSON.parse(JSON.stringify(_.preEditRecordSongData))
                _.editSubPanel.style.display = 'flex';
                _.editSubPanel.style.width = 'fit-content';
                _.editSubPanel.style.right = '0';
                let keyTimeSlider = _.keyTimeSliderContainer.querySelector('#keyTimeSlider');
                keyTimeSlider.min = _.commons.recordOption.intervalArray[index-1]+0.04 || 0;
                keyTimeSlider.max = _.commons.recordOption.intervalArray[index+1]-0.04 || 
                2*content - (_.commons.recordOption.intervalArray[index-1]+0.04);
                keyTimeSlider.value = content;
                keyTimeSlider.step = _.commons.recordOption.snapValPrecisionInterval/subIntervalDivisor
            }
        }
        timeCell.onclick = event => {
            let index = Array.from(timeCell.parentElement.children).indexOf(timeCell)-1;
            _.commons.recordOption.selectedIntervalIndex = index;
            let query = document.querySelector('td.selectedIntervalTime');
            if(query != null) query.className = '';
            timeCell.className = 'selectedIntervalTime';
            _.commons.recordOption.selectedTime = content;
            if(Commons.recordEditModes === Commons.RECORD_MODE){
                let keyTimeSlider = _.keyTimeSliderContainer.querySelector('#keyTimeSlider');
                keyTimeSlider.min = _.commons.recordOption.intervalArray[index-1]+0.04 || 0;
                keyTimeSlider.max = _.commons.recordOption.intervalArray[index+1]-0.04 || 
                2*content - (_.commons.recordOption.intervalArray[index-1]+0.04);
                keyTimeSlider.value = content
                keyTimeSlider.step = _.commons.recordOption.snapValPrecisionInterval/subIntervalDivisor
            }else{
                let wildcardInput = document.querySelectorAll('.editSubPanelWildcardInput')[Commons.recordEditModes-1]
                wildcardInput.parentElement.style.display = 'block';
                wildcardInput.style.width = '3rem'
                wildcardInput.onchange = e => {
                    if(Commons.recordEditModes === Commons.BPS_MODE){
                        let affectedInputs = document.querySelectorAll('td input[type=number]')
                        for(let i = index; i < affectedInputs.length; i++) {
                            affectedInputs[i].value = wildcardInput.valueAsNumber
                            affectedInputs[i].dispatchEvent(new Event('change'))
                        }
                    }else{
                        let fingerRow = _.commons.elem('finger_'+ _.commons.recordOption.currentHand + '_'+ _.commons.recordOption.fingerIndex)
                        for(let i = index; i < fingerRow.children.length; i++){
                            let affectedInput = fingerRow.children[i].querySelector('input[type=number]')
                            if (!affectedInput) continue
                            affectedInput.value = wildcardInput.valueAsNumber
                            affectedInput.dispatchEvent(new Event('change'))
                        }
                    }
                }
            }
        }
    }
    
    playbackFollowIndicator(u1, offset){
        if(this.keyTimeRow.children[u1 + offset]){
            this.keyTimeRow.children[u1 + offset].classList.add('recordingtimeat');
            setTimeout(()=>{if (this.keyTimeRow.children[u1 + offset]) this.keyTimeRow.children[u1 + offset].classList.remove('recordingtimeat');}, 220);
        }
        if(this.commons.recordOption.isRecording){
            if(u1 + offset > 6){
                this.recordTable.parentElement.scroll({
                    left: (u1 + offset - 6)*60,
                    behavior: 'smooth'
                });
            }
        }
    }
    
    createParagraph(content, className){
        let p = document.createElement("p");
        if (Array.isArray(content)) content = '<span>' + content[0] + '</span>' + content[content.length - 1]
        p.className = className || "recordTableKeyTimeParagraph";
        p.innerHTML = content;
        return p;
    }
    
    onClickEmptyCell(td, e){
        let recordOption = this.commons.recordOption;
        if (!td.children.length){
            let toast = this.commons.elem('toast');
            this.onSelectFinger(td.parentElement);
            recordOption.selectedDataCell = Array.from(td.parentElement.children).indexOf(td);
    
            let hand = this.commons.recordSongData[this.commons.activeSoundName].left;
            if(recordOption.currentHand === 1) hand = this.commons.recordSongData[this.commons.activeSoundName].right;
            let intervalNo = parseFloat(this.keyTimeRow.children[recordOption.selectedDataCell].querySelector('.recordTableKeyTimeParagraph').textContent);
            let {index, found} = Commons.binarySearch(hand[recordOption.fingerIndex].i, intervalNo);
            if(!found){
                hand[recordOption.fingerIndex].i.splice(index, 0, recordOption.intervalArray[recordOption.selectedDataCell-1]);
                hand[recordOption.fingerIndex].n.splice(index, 0, 440);
                hand[recordOption.fingerIndex].k.splice(index, 0, -3);
                hand[recordOption.fingerIndex].s.splice(index, 0, 2);
                hand[recordOption.fingerIndex].v.splice(index, 0, .7);
            }
            recordOption.songDataIndex = index;
            
            td.appendChild(this.createParagraph('C', 'keyDot'));
            //td.appendChild(this.createCellDataContainer(0));
            td.onmouseover = e => {
                this.onDataCellHovered(td, 'visible', '1');
            }
            td.onmouseout = e => {
                this.onDataCellHovered(td, 'hidden', '0');
            }
            td.onclick = () => {
                if (Commons.recordEditModes === Commons.RECORD_MODE) {
                    let query = document.querySelector("td.selectedDataCell");
                    if (query != null) query.classList.remove('selectedDataCell');
                    td.classList.add("selectedDataCell");
                    this.onSelectFinger(td.parentElement)
                }
            }
            this.commons.showBox(toast, e);
            recordOption.listeningForManualInsertion = true;
            let query = document.querySelector("td.selectedDataCell");
            if (query != null) query.classList.remove('selectedDataCell');
            td.classList.add("selectedDataCell");
            td.classList.remove('emptyCell');
            Commons.addClassTo([this.keyTimeRow.children[recordOption.selectedDataCell]], "td.selectedIntervalTime");
        }
    }
    
    deleteOneIntervalRecordData(selectedInterval){
        let fragment = {left: [], right: []}
        let selectedIntervalIndex = Array.from(this.keyTimeRow.children).indexOf(selectedInterval);
        this.keyTimeRow.removeChild(selectedInterval);
        let intervalNo = parseFloat(selectedInterval.querySelector('.recordTableKeyTimeParagraph').textContent);
        this.commons.recordOption.intervalArray.splice(Commons.binarySearch(this.commons.recordOption.intervalArray, intervalNo).index-1, 1);
        let length = Math.max(this.leftHandCell.children.length, this.rightHandCell.children.length);
        for(let i = length-1; i >= 0; i--){
            if (this.leftHandCell.children[i]){
                let songData = this.commons.recordSongData[this.commons.activeSoundName]
                let {index, found} = Commons.binarySearch(songData.left[i].i, intervalNo);
                if (found){
                    fragment.left.push({
                        i: songData.left[i].i[index - 1],
                        n: songData.left[i].n[index - 1],
                        k: songData.left[i].k[index - 1],
                        s: songData.left[i].s[index - 1],
                        v: songData.left[i].v[index - 1]
                    })
                    songData.left[i].i.splice(index-1, 1)
                    songData.left[i].n.splice(index-1, 1)
                    songData.left[i].k.splice(index-1, 1)
                    songData.left[i].s.splice(index-1, 1)
                    songData.left[i].v.splice(index-1, 1)
                }
                let cell = this.leftHandCell.children[i].removeChild(this.leftHandCell.children[i].children[selectedIntervalIndex])
            }
            if (this.rightHandCell.children[i]){
                let songData = this.commons.recordSongData[this.commons.activeSoundName]
                let {index, found} = Commons.binarySearch(songData.right[i].i, intervalNo);
                if (found){
                    fragment.right.push({
                        i: songData.right[i].i[index - 1],
                        n: songData.right[i].n[index - 1],
                        k: songData.right[i].k[index - 1],
                        s: songData.right[i].s[index - 1],
                        v: songData.right[i].v[index - 1]
                    })
                    songData.right[i].i.splice(index-1, 1)
                    songData.right[i].n.splice(index-1, 1)
                    songData.right[i].k.splice(index-1, 1)
                    songData.right[i].s.splice(index-1, 1)
                    songData.right[i].v.splice(index-1, 1)
                }
                let cell = this.rightHandCell.children[i].removeChild(this.rightHandCell.children[i].children[selectedIntervalIndex])
            }
        }
        this.commons.recordOption.selectedIntervalIndex = 0;
        this.commons.recordOption.selectedTime = 0;
        return fragment
    }
    
    onIntervalSlide(value){
        let selectedInterval = this.keyTimeRow.querySelector("td.selectedIntervalTime");
        let selectedIntervalIndex = Array.from(this.keyTimeRow.children).indexOf(selectedInterval);
        let songData = Object.values(this.recordDataEditList);
        songData.forEach((v1)=>{
            v1.forEach(v2=>{
                let {index, found} = Commons.binarySearch(v2.i, this.commons.recordOption.intervalArray[selectedIntervalIndex-1]);
                if(found) v2.i[index-1] = value
            })
        })
        this.commons.recordOption.intervalArray[selectedIntervalIndex-1] = value;
        this.keyTimeRow.children[selectedIntervalIndex].children[0].textContent = value.toFixed(4);
    }
    
    deleteAllRecordDataFunction(){
        let oldSongData = this.commons.recordSongData[this.commons.activeSoundName];
        let length = this.keyTimeRow.children.length-1;
        for(let i = length-1; i > 0; i--){
            this.keyTimeRow.removeChild(keyTimeRow.children[i]);
        }
        length = Math.max(this.leftHandCell.children.length, this.rightHandCell.children.length);
        for(let i = length-1; i >= 0; i--){
            if (this.leftHandCell.children[i]) this.leftHandCell.removeChild(this.leftHandCell.children[i]);
            if (this.rightHandCell.children[i]) this.rightHandCell.removeChild(this.rightHandCell.children[i]);
        }
    
        this.commons.computerStartedSinging = false
        this.redisplayRecordControl();
    
        this.commons.recordSongData[this.commons.activeSoundName] = {left:[], right:[]};
        this.commons.recordOption.intervalArray = [];
        return oldSongData
    }
    
    repeatSelectedRecordData(songData, repeatCount, offset){
        const _ = this;
        let recordValuesArray = Object.entries(songData);
        let lastInterval = 0, firstInterval = Number.POSITIVE_INFINITY;
        for(let [key, val] of recordValuesArray){
            for(let j = 0; j < val.length; j++){
                if(!val[j]) continue
                firstInterval = Math.min(val[j].i[0], firstInterval)
                lastInterval = Math.max(val[j].i[val[j].i.length-1], lastInterval)
            }
        }
        const intervalDifference = lastInterval - firstInterval
        let cummulativeDifference = intervalDifference
        for(let [key, val] of recordValuesArray){
            for(let j = 0; j < val.length; j++){
                let intervalArray = [], frequencyArray = [], keyArray = [], sustainArray = [], volumeArray = [];
                for(let r = 0; r < repeatCount; r++){
                    for(let k = 0; k < val[j].i.length; k++){
                        if(!val[j]) continue
                        intervalArray.push(val[j].i[k] + cummulativeDifference + parseFloat(offset))
                        frequencyArray.push(val[j].n[k]);
                        keyArray.push(val[j].k[k]);
                        sustainArray.push(val[j].s[k])
                        volumeArray.push(val[j].v[k])
                    }
                    cummulativeDifference += intervalDifference + parseFloat(offset)
                }
                val[j].i.push(...intervalArray)
                val[j].n.push(...frequencyArray)
                val[j].k.push(...keyArray)
                val[j].s.push(...sustainArray)
                val[j].v.push(...volumeArray)
            }
        }
    }

    offsetRecord(songData, offset){
        const _ = this;
        let recordValuesArray = Object.entries(songData);
        let finger = recordValuesArray[_.commons.recordOption.currentHand][_.commons.recordOption.fingerIndex]
        let {index, found} = Commons.binarySearch(finger.i, _.commons.recordOption.selectedTime)
        if(found){
            for(let k = index; k < finger.i.length; k++){
                finger.i[k] += offset
            }
        }
    }

    createEmptyGridTimeline(howMany){
        if(!this.commons.elem('finger_1_0')) this.addNewFinger(false);
        this.onSelectFinger(this.commons.elem('finger_1_0'));
        let snapValPrecisionInterval = this.commons.recordOption.snapValPrecisionInterval
        let endingTime = this.commons.recordOption.intervalArray[this.commons.recordOption.intervalArray.length-1] ||0
        let fingerEntry = {frequency: 440, key: -3, sus: 2, vol: 0.7}
        for(let i = 1; i <= howMany; i++){
            fingerEntry.interval = i*snapValPrecisionInterval + Math.max(snapValPrecisionInterval, endingTime);
            let fingerDataCell = this.insertSoundIntoSongData(fingerEntry, false);
            this.removeFingerData({dataCell: fingerDataCell});
        }
    }
    
    buildTableFromSongData(songData, shouldAddStates=false){
        if(!songData) return
        let currentHand = this.commons.recordOption.currentHand;
        let fingerIndex = this.commons.recordOption.fingerIndex;
        let oldSongData = this.deleteAllRecordDataFunction()
        let recordValuesArray = Object.entries(songData);
        let recordDataEditListArray;
        //if (shouldAddStates) recordDataEditListArray = Object.values(this.recordDataEditList)
        for(let [key, val] of recordValuesArray){
            for(let j = 0; j < val.length; j++){
                this.addNewFinger(key==='left'?true:false);
                if (!val[j]) continue
                for(let k = 0; k < val[j].i.length; k++){
                    let fingerEntry = {interval: val[j].i[k], frequency: val[j].n[k], key: val[j].k[k], sus: val[j].s ? val[j].s[k] : 2, vol: val[j].v ? val[j].v[k] : 0.7}
                    let fingerDataCell = this.insertSoundIntoSongData(fingerEntry, false);
                    if (shouldAddStates){
                        if (this.recordDataEditList[key][j] && this.recordDataEditList[key][j].n[k]) fingerDataCell.style.backgroundColor = 'wheat'
                    }
                }
            }
        }
        let fingerRow = this.commons.elem('finger_' + currentHand + "_" + fingerIndex);
        if (fingerRow) this.onSelectFinger(fingerRow);
        return oldSongData
    }
    
    insertSoundIntoSongData(dataset, snapInterval=true){
        let recordOption = this.commons.recordOption, radius = 0.04;
        let finger = {i:[], n: [], k: []};
        let interval = dataset.interval ? parseFloat(dataset.interval) : this.commons.audioCtx.currentTime - recordOption.recordStartTime;
        let intervalBeforeSnapping = interval;
        if(this.snapToBeatSwitch.classList.contains('switchon')){
            let convenienceFactor = 1 / recordOption.snapValPrecisionInterval
            interval = Math.round(convenienceFactor * interval) / convenienceFactor
        }
        let note = parseInt(dataset['frequency']);
        let key =  dataset.key ? parseInt(dataset.key) : (parseInt(dataset['octave']) * 12) + parseInt(dataset['note']) - 36 ;
        let sus = dataset.sus ? parseFloat(dataset.sus) : 2
        let vol = dataset.vol ? parseFloat(dataset.vol) : 0.7
        
        let splicer = (finger, index, interval) => {
            finger.i.splice(index, 0, interval);
            finger.n.splice(index, 0, note);
            finger.k.splice(index, 0, key);
            finger.s.splice(index, 0, sus);
            finger.v.splice(index, 0, vol);
        }
        
        let parallelNotes = handIndex => {
            let hand = this.commons.recordSongData[this.commons.activeSoundName].left;
            if (handIndex === 1) hand = this.commons.recordSongData[this.commons.activeSoundName].right;
    
            finger = hand[recordOption.fingerIndex];
            if (!finger.s) finger.s = [];
            if (!finger.v) finger.v = [];
            let {index, found} = Commons.binarySearch(finger.i, interval);
            if(!found){
                splicer(finger, index, interval)
            }else{
                if (Math.abs(interval - intervalBeforeSnapping) > recordOption.snapValPrecisionInterval/4) this.tips.suggestToIncreaseStepDivisor++
                for (let j = 0; j < 5; j++){
                    if (j === recordOption.fingerIndex) continue;
                    if (hand[j]){
                        let {index, found} = Commons.binarySearch(hand[j].i, interval);
                        if (found) continue;
                        splicer(hand[j], index, interval)
                        break
                    }else{
                        let fingerRow = this.commons.elem('finger_' + handIndex + "_" + recordOption.fingerIndex);
                        this.addNewFinger(handIndex === 0 ? true : false);
                        this.onSelectFinger(fingerRow);
                        splicer(hand[j], 0, interval)
                        //console.log(hand[j], prevInterval, index)
                        break
                    }
                }
            }
        }
        parallelNotes(recordOption.currentHand);
        return this.addFingerTableData({i: interval, n: note, k: key});
    }
    
    startMetronome(finger, t){
        let metro = this.commons.recordOption.metronome;
        let osc = this.commons.audioCtx.createOscillator();
        let metroGain = this.commons.audioCtx.createGain();
        metroGain.gain.value = 0.00000001
        osc.connect(metroGain);
        metroGain.connect(this.commons.audioCtx.destination);
        osc.frequency.value = 642;
        let factor = metro.beat * 60/metro.bpm;
        this.commons.recordOption.snapValPrecisionInterval = factor/(document.querySelector('#subIntervalInput').valueAsNumber*metro.beat);
        let howManyMetronomeClicks = this.commons.recordOption.selectedTime /(60/metro.bpm)
        let startLag = (howManyMetronomeClicks - Math.floor(howManyMetronomeClicks)) * 60/metro.bpm
        let metroClickStartIndex = Math.max(howManyMetronomeClicks % metro.beat, 0)
        let startOffsetIndex = 0, firstInterval = 0
        for(let k= 0; k < 70; k++){
            for(let j = 0; j < metro.beat; j++){
                if (startOffsetIndex <= metroClickStartIndex-1) {
                    startOffsetIndex++
                    firstInterval = finger.i[(j+1)]
                    continue
                }
                osc.frequency.setValueAtTime(finger.n[j], t + finger.i[j]-firstInterval - startLag + factor * k);
                metroGain.gain.setValueAtTime(.3, t + finger.i[j]-firstInterval - startLag + factor * k);
                metroGain.gain.setTargetAtTime(.0001, t + finger.i[j]-firstInterval - startLag + factor * k, 0.2);
            }
        }
        osc.start(t + 0.1);
        osc.onended = () => {
            let arr = Array.from(this.commons.metroIndicator.children)
            for(let i = 0; i< arr.length; i++){
                this.commons.metroIndicator.removeChild(arr[i]);
            }
        }
        return osc;
    }
    
    snapRecordValuesToMetronome(){
        let recordOption = this.commons.recordOption;
        let recordValuesArray = Object.values(this.commons.recordSongData[this.commons.activeSoundName]);
        let valuesSnapCount = 0;
        let previousInterval = -1;
        let subIntervalInput = document.querySelector('#subIntervalInput')
        subIntervalInput.min = subIntervalInput.valueAsNumber
        this.commons.recordOption.snapValPrecisionInterval = 60/(document.querySelector('#subIntervalInput').valueAsNumber*recordOption.metronome.bpm);
        this.recordHistory.undo[this.commons.activeSoundName].push(this.commons.recordSongData[this.commons.activeSoundName])
        function correctValues(array, i) {
            while(recordOption.snapValPrecisionInterval * valuesSnapCount <= array[i]){
                valuesSnapCount++;
            }
            let rightValue = recordOption.snapValPrecisionInterval * valuesSnapCount, //the closest snap value above interval array at i
            leftValue = recordOption.snapValPrecisionInterval * (valuesSnapCount - 1); //the closest snap value below interval array at i
            let correction = 0;
            if(Math.abs(rightValue - array[i]) > Math.abs(leftValue - array[i])){
                correction = leftValue - array[i]; // gives a -ve number
            }else{correction = rightValue - array[i];} // gives a +ve number
            if (array[i] + correction != array[i-1]) array[i] += correction;
        }
    
        for(let i = 0; i< recordOption.intervalArray.length; i++){
            correctValues(recordOption.intervalArray, i);
            if (previousInterval === recordOption.intervalArray[i]){
                this.correctUI(i, false)
                recordOption.intervalArray.splice(i, 1);
                i--;
            }else {
                this.correctUI(i);
                previousInterval = recordOption.intervalArray[i];
            }
        }
    
        for(let j = 0; j < recordValuesArray.length; j++){
            for(let k = 0; k < recordValuesArray[j].length; k++){
                valuesSnapCount = 0;
                for(let i = 0; i < recordValuesArray[j][k].i.length; i++){
                    correctValues(recordValuesArray[j][k].i, i);
                }
            }
        }
    }
    
    generateExampleRelativeSongData(){
        let jsonObject = {
            data: {
                bps: [],
                order: [],
                beatNumbers: [],
                intervals: [],
                keys: []
            }
        }
        jsonObject.data.bps.push((this.commons.recordOption.metronome.bpm/60) * this.commons.recordOption.metronome.beat)
        let recordValuesArray = Object.values(this.commons.recordSongData[this.commons.activeSoundName]);
        let shortestRelInterval = Number.POSITIVE_INFINITY;
        for (let k =0; k < recordValuesArray.length; k++){
            for (let j = 0; j < recordValuesArray[k].length; j++){
                for(let i = 0; i < recordValuesArray[k][j].i.length; i++){
                    if(recordValuesArray[k][j].i[i+1]){
                        let interval = recordValuesArray[k][j].i[i+1] - recordValuesArray[k][j].i[i];
                        shortestRelInterval = Math.min(shortestRelInterval, interval);
                    }
                }
            }
        }
        for (let k =0; k < recordValuesArray.length; k++){
            for (let j = 0; j < recordValuesArray[k].length; j++){
                let relativeInterval = [];
                for(let i = 0; i < recordValuesArray[k][j].i.length; i++){
                    if(recordValuesArray[k][j].i[i+1]){
                        let interval = recordValuesArray[k][j].i[i+1] - recordValuesArray[k][j].i[i];
                        relativeInterval.push(interval);
                    }
                }
                for(let i = 0; i < relativeInterval.length; i++){
                    relativeInterval[i] = relativeInterval[i] * 1 / shortestRelInterval;
                }
                relativeInterval.push(Math.ceil(shortestRelInterval))
                if (!arrayEquals(relativeInterval, jsonObject.data.intervals[jsonObject.data.intervals.length - 1])){
                    jsonObject.data.order.push({hand: k, interval: jsonObject.data.intervals.length});
                    jsonObject.data.intervals.push(relativeInterval);
                    jsonObject.data.beatNumbers.push(Math.round(recordValuesArray[k][j].i[0] * 1 / shortestRelInterval))
                }
                jsonObject.data.keys.push(recordValuesArray[k][j].k);
            }
        }
        let xhr = new XMLHttpRequest();
        xhr.open('POST', '/virtualpiano/recordedsong', true);
        xhr.setRequestHeader('Content-type', 'application/json; charset=utf-8');
        xhr.send(JSON.stringify(jsonObject));
    
        function arrayEquals(a, b) {
            return Array.isArray(a) &&
                Array.isArray(b) &&
                a.length === b.length &&
                a.every((val, index) => val === b[index]);
        }
    }
    
    removeSoundFromSongData(){
        if (this.commons.recordOption.currentHand == 0){
            this.commons.recordSongData[this.commons.activeSoundName].left[this.commons.recordOption.fingerIndex].i.splice(this.commons.recordOption.selectedDataCell, 1);
        }else{
            this.commons.recordSongData[this.commons.activeSoundName].right[this.commons.recordOption.fingerIndex].i.splice(this.commons.recordOption.selectedDataCell, 1);
        }
    }
    
    handleRecording(data){
        let recordOption = this.commons.recordOption;
        if (Commons.appState == Commons.RECORDING_STATE){
            if (recordOption.fingerSelected){
                this.insertSoundIntoSongData(data);
            }else{
                console.log('select a finger')
            }
        }
        //onReceiveManualInsertionData(data);
        if(recordOption.listeningForManualInsertion) {
            let hand = this.commons.recordSongData[this.commons.activeSoundName].left;
            if(recordOption.currentHand === 1) hand = this.commons.recordSongData[this.commons.activeSoundName].right;
            let note = parseInt(data['frequency']);
            let key = (parseInt(data['octave']) * 12) + parseInt(data['note']) - 36;
            if (recordOption.listeningForSweepFreq) {
                let initialNote = hand[recordOption.fingerIndex].n[recordOption.songDataIndex]
                let initialKey = hand[recordOption.fingerIndex].k[recordOption.songDataIndex]
                hand[recordOption.fingerIndex].n[recordOption.songDataIndex] = [note, initialNote[initialNote.length - 1] || initialNote];
                hand[recordOption.fingerIndex].k[recordOption.songDataIndex] = [key, initialKey[initialKey.length - 1] || initialKey];
                this.doEditUpdate(key, initialKey);
                recordOption.listeningForSweepFreq = false;
            }else{
                hand[recordOption.fingerIndex].n[recordOption.songDataIndex] = note;
                hand[recordOption.fingerIndex].k[recordOption.songDataIndex] = key;
                this.doEditUpdate(key);
            }
            this.commons.elem('toast').style.display = "none";
            recordOption.listeningForManualInsertion = false;
            this.commons.toggleableShown = false;
            return;
        }
    }
    
    onReceiveManualInsertionData(data){
        let hand = this.commons.recordSongData[this.commons.activeSoundName].left;
        if(this.commons.recordOption.currentHand === 1) hand = this.commons.recordSongData[this.commons.activeSoundName].right;
        hand[this.commons.recordOption.fingerIndex].i.splice(
            this.commons.recordOption.selectedDataCell, 0, this.commons.recordOption.intervalArray[this.commons.recordOption.selectedDataCell]);
        hand[this.commons.recordOption.fingerIndex].n.splice(
            this.commons.recordOption.selectedDataCell, 0, data.frequency);
        hand[this.commons.recordOption.fingerIndex].k.splice(
            this.commons.recordOption.selectedDataCell, 0, ((this.commons.rhsOctave + data.octave) * 12) + data.note - this.commons.rhsOctave);
        
        this.addKeyDot();
        this.commons.showBox(this.commons.elem('toast'), null);
    }

    showRecordScore(){
        this.commons.elem('scoresheetoutput').style.display = 'block'
        this.recordTable.style.display = 'none'
        const { Factory, EasyScore, System } = Vex.Flow;
		const vf = new Factory({
		  renderer: { elementId: 'scoresheetoutput', width: 800, height: 500 },
		});
		const score = vf.EasyScore();
		const system = vf.System();
        let beat = document.querySelector('#subIntervalInput').valueAsNumber * this.commons.recordOption.metronome.beat
        let bottomValue = 4
		for(let [key, val] of Object.entries(this.commons.recordSongData[this.commons.activeSoundName])){
		    let stave = {voices: []}
            for(let j = 0; j < val.length; j++){
                let initialRest = bottomValue * this.commons.recordOption.snapValPrecisionInterval / Math.pow(2, (val[j].i[0] % beat)-1)
                let scoreString;
                //for(let i = 0; i < Math.floor(val[j].i[0]/beat); i++) scoreString = '1r, ';
                scoreString = /*initialRest + */'4r, c4/1';
                /*for(let k = 0; k < val[j].k.length; k++){
                    let noOfSteps1 = val[j].i[k] / this.commons.recordOption.snapValPrecisionInterval
                    let noOfSteps2 = val[j].i[k+1] ? val[j].i[k+1] / this.commons.recordOption.snapValPrecisionInterval : Math.ceil(noOfSteps1/beat)*beat
                    let noteDuration = ['1, ', '2, ', 'h., ', '4, ', 'q., ', 'q.., ', '8, ', '16, ', '32, ', '64, '][Math.round(noOfSteps2 - noOfSteps1 - 1)]
                    scoreString += Commons.notekeys[(val[j].k[k]+36)%12].note + Math.floor((val[j].k[k]+36) / 12) + '/'+ (Math.round(noOfSteps2 - noOfSteps1)/beat) + ', ';
                }*/
                console.log(scoreString)
                let notes = score.notes(scoreString, { stem: ['up', 'down', 'down', 'down', 'down'][j]})
                let voice = score.voice(notes)
                stave.voices.push(voice)
            }
            system.addStave(stave).addClef(key === 'left' ? 'bass' : 'treble')
            .addTimeSignature(beat + '/' + bottomValue);
        }
        system.addConnector()
		vf.draw();
    }
}

let commons = new Commons();
let pianoVisuals = new PianoVisuals(commons);
let record = pianoVisuals.getRecord();
let variantListing;
let uidDoc, projectUidDoc;

        let urlID = 'jcnoJmqIQHgmusPRFAmS2IcWszr2';
        projectIndex = 0;
        variantIndex = 0;
        uid = 'jcnoJmqIQHgmusPRFAmS2IcWszr2'
                    projectData = Commons.DEFAULT_PROJECT_DATA
                    projectSoundNames = projectData.projectSoundNames;
                    let variants = projectData.variants || [];
                    Commons.SoundLibrary[projectSoundNames[0]].soundOscGroupsOf =  3
                    console.log(variants)
                        variantListing = new VariantListing(commons, variants, record);
                        variantListing.initOnLoad();
                        record.initOnLoad();
                        pianoVisuals.engine.hideLoadingUI();
                    
                    document.getElementById('downloadButton').addEventListener('click', ()=> {
                        let downloadEntry = {}
                        let availableForDownload = {audio: true, video: true}
                        let audioTabElt = document.querySelectorAll('#downloadDialog .tab-element')[0]
                        let videoTabElt = document.querySelectorAll('#downloadDialog .tab-element')[1]

                        audioTabElt.onclick = e => {
                            if(variants[variantIndex].downloads){
                                downloadEntry = variants[variantIndex].downloads.find(entry=>{
                                    return entry.buyerid === uid && entry.downloadFormat === 'audio'
                                })
                            }
                            showAcquisitionFlow(downloadEntry, availableForDownload)
                        }
                        videoTabElt.onclick = e => {
                            if(variants[variantIndex].downloads){
                                downloadEntry = variants[variantIndex].downloads.find(entry=>{
                                    return entry.buyerid === uid && entry.downloadFormat === 'video'
                                })
                            }
                            showAcquisitionFlow(downloadEntry, availableForDownload)
                        }
                        if(variants[variantIndex].downloads){
                            downloadEntry = variants[variantIndex].downloads.find(entry=>{
                                return entry.buyerid === uid
                            })
                        }
                        showAcquisitionFlow(downloadEntry, availableForDownload)
                    })
                    
                    flutterwaveCallback = function(payment) {
                        if (payment.status === 'successful'){
                            window.verified = true;
                            const now = Date.now()
                            let creatorLedgerData = {buyerid: uid, affiliate: '', downloadFormat: userPurchaseInfo.item.downloadType, 
                                downloadPrice: userPurchaseInfo.item.downloadPrice, share: 70, tx_ref: payment.tx_ref, tx_id: payment.transaction_id, date: now}
                            
                            downloadedSongs.push({songId: urlID, downloadFormat: userPurchaseInfo.item.downloadType, downloadPrice: userPurchaseInfo.item.downloadPrice, date: now})
                            uidDoc.update({downloadedSongs: downloadedSongs}).catch(err => {console.log(err)})
                            if (!variants[variantIndex].downloads) variants[variantIndex].downloads = [];
                            variants[variantIndex].downloads.push(creatorLedgerData)
                            projectUidDoc.update({variants: variants}).then(data => {
                                console.log(data);
                                checkoutModal.close();
                                document.getElementById('downloadButton').click();
                            }).catch(err => {console.log(err)})
                        }
                    }
        
window.addEventListener('resize', ()=>{
    Array.prototype.forEach.call(document.querySelectorAll('.toggleable'), v=>{v.style.display = "none";})
});

window.addEventListener('load', e=> {
    commons.initOnLoad()
    pianoVisuals.initOnLoad()
});

function makePayment() {
    if (['7Q42eNVTWrQyRyebLwakbBk1snq2', 'KFoIVN8nScMPDOXsxXAT78IWeFH2', 'jcnoJmqIQHgmusPRFAmS2IcWszr2'].indexOf(urlID) > -1){
        downloadedSongs.push({songId: uid+'_'+projectIndex+'_'+variantIndex, downloadFormat: userPurchaseInfo.item.downloadType, downloadPrice: 0, date: Date.now()})
        uidDoc.update({downloadedSongs: downloadedSongs}).catch(err => {console.log(err)})
        projectData.variants[variantIndex].downloads = [];
        projectData.variants[variantIndex].downloads.push({buyerid: uid, affiliate: '', downloadFormat: userPurchaseInfo.item.downloadType, 
        downloadPrice: 0, share: 70, date: Date.now()})
        projectUidDoc.update({variants: projectData.variants}).then(data => {
            console.log(data);
            document.getElementById('downloadButton').click();
        }).catch(err => {console.log(err)})
        return
    }
    checkoutModal = FlutterwaveCheckout({
        public_key: "FLWPUBK_TEST-c7c85ccc2ede4aaaa47bb4b8ef73d00c-X",
        tx_ref: document.querySelector('#downloadButton>input').value,
        amount: userPurchaseInfo.item.price,
        currency: "USD",
        payment_options: "card, ussd, credit, barter, account, banktransfer, mpesa",
        bank_transfer_options: {
            expires: 5000
        },
        meta: {
            consumer_id: userPurchaseInfo.uid,
            consumer_mac: "92a3-912ba-1192a",
        },
        customer: {
            email: userPurchaseInfo.email,
        },
        customizations: {
            title: "Commpiano checkout",
            description: "Payment for "+ userPurchaseInfo.item.name,
            logo: "https://commpiano.com/favicon.png",
        },
        callback: flutterwaveCallback,
        onclose: function(incomplete) {
            console.log('closed & incomplete = '+ incomplete)
        }
    });
}

function showAcquisitionFlow(downloadEntry, availableForDownload){
    let paymentDialog = document.getElementById('paymentDialog')
    let downloadDialog = document.getElementById('downloadDialog')
    if(downloadEntry && 'buyerid' in downloadEntry){
        paymentDialog.style.display = 'none'
        let audio = downloadDialog.querySelector('audio')
        let video = downloadDialog.querySelector('video')
        let mediaTypeSelect = downloadDialog.querySelector('#download_mediatype')
        let filenameInput = downloadDialog.querySelector('#download_filenameinput')
        let rootNoteSelect = downloadDialog.querySelector('#download_rootkey')
        downloadDialog.style.display = 'block'
        if (downloadEntry.downloadFormat === 'audio'){
            Commons.addClassTo([downloadDialog.querySelectorAll('.tab-element')[0]], '.selected');
            mediaTypeSelect.innerHTML = '<option value="audio/ogg; codecs=vorbis">Ogg</option>'+
            '<option value="audio/flac; codecs=flac">Wav</option>'
            if (!filenameInput.value.length) filenameInput.value = 'recordingAudio'
            document.getElementById('recordToFile').onclick = e=>{
                recordToAudio(e, {mediaType: mediaTypeSelect.value, fileName: filenameInput.value, rootNote: rootNoteSelect.selectedIndex})
            }
            video.style.display = 'none'
            audio.style.display = 'none'
        }else{
            Commons.addClassTo([downloadDialog.querySelectorAll('.tab-element')[1]], '.selected');
            mediaTypeSelect.innerHTML = '<option value="video/webm; codecs=vp9">Webm</option>'
            if (!filenameInput.value.length) filenameInput.value = projectData.projectName
            document.getElementById('recordToFile').onclick = e=>{
                recordToVideo(e, {mediaType: mediaTypeSelect.value, fileName: filenameInput.value, rootNote: rootNoteSelect.selectedIndex})
            }
            audio.style.display = 'none'
            video.style.display = 'none'
        }
    }else{
        paymentDialog.style.display = 'block'
        downloadDialog.style.display = 'none'
        userPurchaseInfo.item.name = projectData.projectName;
        let downloadSelectAudio = document.getElementById('download_select_audio');
        let downloadSelectVideo = document.getElementById('download_select_video');
        if(availableForDownload.audio){
            downloadSelectAudio.style.display = 'inline-block'
            downloadSelectAudio.onclick = ()=> {
                if (downloadEntry && downloadEntry.downloadFormat === 'audio') showAcquisitionFlow(downloadEntry, availableForDownload)
                downloadSelectVideo.style.backgroundColor = ''
                downloadSelectAudio.style.backgroundColor = 'lightgreen'
                userPurchaseInfo.item.price = 5;
                userPurchaseInfo.item.downloadType = 'audio';
                document.getElementById('download_price').textContent = userPurchaseInfo.item.price
                document.querySelectorAll('#downloadDialog .tab-element')[0].click()
            }
        }
        if(availableForDownload.video){
            downloadSelectVideo.style.display = 'inline-block'
            downloadSelectVideo.onclick = ()=> {
                if (downloadEntry && downloadEntry.downloadFormat === 'video') showAcquisitionFlow(downloadEntry, availableForDownload)
                downloadSelectAudio.style.backgroundColor = ''
                downloadSelectVideo.style.backgroundColor = 'lightgreen'
                userPurchaseInfo.item.downloadType = 'video'
                userPurchaseInfo.item.price = 15
                document.getElementById('download_price').textContent = userPurchaseInfo.item.price
                document.querySelectorAll('#downloadDialog .tab-element')[1].click()
            }
        }
    }
}

function recordToAudio(e, param){
    param = Object.assign({mediaType: 'audio/flac; codecs=flac', fileName: 'recordingAudio', rootNote: 0}, param)
    let destination = commons.audioCtx.createMediaStreamDestination();
    const mediaRecorder = new MediaRecorder(destination.stream);
    let chunks = [], progress = 0;
    let audio = document.querySelector('#downloadDialog>audio')
    if(pianoVisuals.renderLoopActive) pianoVisuals.toggle3dRendering()
    document.querySelector('p#message').textContent = "...Writing to file";
    mediaRecorder.start();
    
    let playbackData = {}
    for(let [key, val] of Object.entries(projectData.variants[variantIndex].variant.songData)){
        if (param.rootNote !== 0){
            let workingList = Object.values(val)
            for (let handIndex = 0; handIndex < workingList.length; handIndex++){
                for (let fingerIndex = 0; fingerIndex < workingList[handIndex].length; fingerIndex++){
                    let finger = workingList[handIndex][fingerIndex]
                    for (let i = 0; i < finger.i.length; i++){
                        if (Array.isArray(finger.k[i])){
                            for (let ii = 0; ii < finger.k[i].length; ii++){
                                finger.k[i][ii] += param.rootNote
                                finger.n[i][ii] = PianoVisuals.getFreq(finger.k[i][ii])
                            }
                        }else{
                            finger.k[i] += param.rootNote
                            finger.n[i] = PianoVisuals.getFreq(finger.k[i])
                        }
                    }
                }
            }
        }
        commons.dTime = Math.max(commons.dTime, Commons.lastToFinish(val))
        if(!playbackData.startWhen) playbackData = commons.startComputerTone(val, {soundFunction: Commons.SoundLibrary[key], dest: destination, recorder: mediaRecorder, soundName: key})
        else commons.startComputerTone(val, {soundFunction: Commons.SoundLibrary[key], dest: destination, recorder: mediaRecorder, soundName: key, startWhen: playbackData.startWhen})
    }

    mediaRecorder.ondataavailable = function (evt){
        chunks.push(evt.data);
        progress = 100 * pianoVisuals.seeker.value / commons.dTime;
        downloadDialog.querySelector('#downloadProgress').style.height = 'calc(' + progress + '% - 2em)'
    }

    mediaRecorder.onstop = function (evt) {
        let blob = new Blob(chunks, param.mediaType);
        audio.src = URL.createObjectURL(blob)
        document.querySelector('#message').textContent = "Completed write process";
        if(!pianoVisuals.renderLoopActive) pianoVisuals.toggle3dRendering()
        let link = video.nextElementSibling
        if(!link){
            link = document.createElement('a')
            link.class = 'downloadlink'
            link.textContent = 'Download'
            audio.after(link)
        }
        link.setAttribute('download', param.fileName) 
        link.setAttribute('href', audio.src) 
    }
}

function recordToVideo(e, param) {
    param = Object.assign({mediaType: 'video/webm; codecs=vp9', fileName: 'recordingVideo', cameraAngles: 1, rootNote: 0, environment: 'default'}, param)
    let chunks = [], progress = 0;
    let stream = pianoVisuals.canvas.captureStream(25);
    let destination = commons.audioCtx.createMediaStreamDestination();
    stream.addTrack(destination.stream.getAudioTracks()[0])
    pianoVisuals.canvas.requestFullscreen().then(()=> {
        if(!pianoVisuals.renderLoopActive) pianoVisuals.toggle3dRendering()
        commons.elem('freeze3d').disabled = true;
        try{
            let mediaRecorder = new MediaRecorder(stream, {
                mimeType: param.mediaType //video/mp4 codecs="avc1.424028, mp4a.40.2
            });
            mediaRecorder.start(2000);
            
            let playbackData = {}
            for(let [key, val] of Object.entries(projectData.variants[variantIndex].variant.songData)){
                if (param.rootNote !== 0){
                    let workingList = Object.values(val)
                    for (let handIndex = 0; handIndex < workingList.length; handIndex++){
                        for (let fingerIndex = 0; fingerIndex < workingList[handIndex].length; fingerIndex++){
                            let finger = workingList[handIndex][fingerIndex]
                            for (let i = 0; i < finger.i.length; i++){
                                if (Array.isArray(finger.k[i])){
                                    for (let ii = 0; ii < finger.k[i].length; ii++){
                                        finger.k[i][ii] += param.rootNote
                                        finger.n[i][ii] = PianoVisuals.getFreq(finger.k[i][ii])
                                    }
                                }else{
                                    finger.k[i] += param.rootNote
                                    finger.n[i] = PianoVisuals.getFreq(finger.k[i])
                                }
                            }
                        }
                    }
                }
                commons.dTime = Math.max(commons.dTime, Commons.lastToFinish(val))
                if(!playbackData.startWhen) playbackData = commons.startComputerTone(val, {soundFunction: Commons.SoundLibrary[key], showPianoKeyVisuals: true, dest: destination, recorder: mediaRecorder, soundName: key, showParticle: true})
                else commons.startComputerTone(val, {soundFunction: Commons.SoundLibrary[key], dest: destination, recorder: mediaRecorder, soundName: key, startWhen: playbackData.startWhen, showParticle: true})
            }
        
            mediaRecorder.ondataavailable = e => {
                chunks.push(e.data);
                progress = 100 * pianoVisuals.seeker.value / commons.dTime;
                //downloadDialog.querySelector('#downloadProgress').style.height = 'calc(' + progress + '% - 2em)'
            }
        
            mediaRecorder.onstop = e => {
                let blob = new Blob(chunks, {type: param.mediaType});
                let url = URL.createObjectURL(blob);
                let video = document.querySelector('#downloadDialog video')
                video.style.display = 'block'
                video.src = url
                let link = video.nextElementSibling
                if(!link){
                    link = document.createElement('a')
                    link.className = 'downloadlink'
                    link.textContent = 'Download'
                    video.after(link)
                }
                link.setAttribute('download', param.fileName) 
                link.setAttribute('href', url)
                commons.elem('freeze3d').disabled = false;
                document.exitFullscreen()
            }
        }catch(e){
            commons.triggerGuideModal({title: 'Alert', message: 'Codec option not supported by your browser. Choose another format option'}, {
                content: ['Got it'],
                triggerNext: [()=>{
                    commons.resetModalElements();
                }]
            })
            commons.elem('freeze3d').disabled = false;
            document.exitFullscreen()
        }
    })
}