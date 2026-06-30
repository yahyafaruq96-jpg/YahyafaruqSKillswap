/* ==========================================================
   SkillSwap V2
   Core : Router
========================================================== */

export default class Router{

    static go(url){

        window.location.href=url;

    }

    static back(){

        window.history.back();

    }

    static reload(){

        window.location.reload();

    }

}