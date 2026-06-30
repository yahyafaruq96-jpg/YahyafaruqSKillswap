/* ==========================================================
   SkillSwap V2
   Core : Event Bus
========================================================== */

class EventBus{

    constructor(){

        this.events={};

    }

    on(event,callback){

        if(!this.events[event]){

            this.events[event]=[];

        }

        this.events[event].push(callback);

    }

    emit(event,data){

        if(!this.events[event]) return;

        this.events[event].forEach(callback=>callback(data));

    }

}

export default new EventBus();