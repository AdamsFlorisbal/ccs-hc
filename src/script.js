// Efeito de Scroll Reveal
document.addEventListener("DOMContentLoaded", () => {
    const elements = document.querySelectorAll("[data-reveal]");
  
    const revealOnScroll = () => {
      elements.forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.9) {
          el.classList.add("opacity-100", "translate-y-0");
        } else {
          el.classList.remove("opacity-100", "translate-y-0");
        }
      });
    };
  
    window.addEventListener("scroll", revealOnScroll);
    revealOnScroll();
  });
  
  // Controle de vídeo
  const video = document.getElementById("video");
  
  const playPause = () => {
    video.paused ? video.play() : video.pause();
  };
  
  const makeBig = () => {
    video.style.width = "600px";
  };
  
  const makeNormal = () => {
    video.style.width = "100%";
  };
  