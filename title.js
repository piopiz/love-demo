(function(){
    const originalTitle = document.title;
    const awayTitle = 'NIE ZOSTAWIAJ MNIE TAK!!!';

    document.addEventListener('visibilitychange', () => {
    document.title = document.hidden ? awayTitle : originalTitle;
});

    window.addEventListener('blur', () => document.title = awayTitle);
    window.addEventListener('focus', () => document.title = originalTitle);
})();
