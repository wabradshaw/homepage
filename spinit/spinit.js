// Spin It! page: background wheel, shuffled byline and video pop-up
(function(){

	// ---------- Shuffle the designers' names on each load ----------
	var holder = document.getElementById("designers");
	if(holder){
		var names = Array.prototype.slice.call(holder.querySelectorAll(".designer"));
		for(var i = names.length - 1; i > 0; i--){
			var j = Math.floor(Math.random() * (i + 1));
			var swap = names[i]; names[i] = names[j]; names[j] = swap;
		}
		holder.textContent = "";
		names.forEach(function(name, index){
			if(index > 0){
				holder.appendChild(document.createTextNode(index === names.length - 1 ? " and " : ", "));
			}
			holder.appendChild(name);
		});
	}

	// ---------- Background wheel ----------
	var SECONDS_PER_TURN = 15;
	var CX = 705.69694, CY = 167.69264;           // wheel centre, in the SVG's layer2 coordinates
	var LAYERS = [
		{ id: "layer3", dx: -0.6356, dy: 0.6356 },  // wheel shadow
		{ id: "layer4", dx: 0,       dy: 0      },  // wheel
		{ id: "layer5", dx: -0.3876, dy: 0.6358 },  // dice shadows
		{ id: "layer6", dx: 0,       dy: 0      }   // dice
		// layer7, the spoke, stays still
	];

	var wheel = document.getElementById("wheel");
	fetch("../images/spinit/animation/total.svg")
		.then(function(response){ return response.text(); })
		.then(function(svg){
			wheel.innerHTML = svg.slice(svg.indexOf("<svg"));
			var layers = LAYERS.map(function(l){
				return { el: wheel.querySelector("#" + l.id), dx: l.dx, dy: l.dy };
			});
			function setAngle(a){
				layers.forEach(function(l){
					// Each shadow turns around the centre moved by its own offset,
					// so it always falls in the same direction
					l.el.setAttribute("transform", "rotate(" + a + " " + (CX + l.dx) + " " + (CY + l.dy) + ")");
				});
			}
			if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){
				return;
			}
			var t0 = null;
			requestAnimationFrame(function step(now){
				if(t0 === null){ t0 = now; }
				setAngle(((now - t0) / 1000 / SECONDS_PER_TURN * 360) % 360);
				requestAnimationFrame(step);
			});
		})
		.catch(function(){ /* Decorative only: the page works without it */ });

	// ---------- Video pop-up ----------
	var dialog = document.getElementById("video-dialog");
	var frame = document.getElementById("video-frame");
	var openButton = document.getElementById("video-button");
	var youtubeId = dialog.getAttribute("data-youtube");

	// Show a thumbnail first and only load YouTube when someone presses play
	function showThumbnail(){
		if(!youtubeId){ return; }
		frame.innerHTML = "";
		var play = document.createElement("button");
		play.type = "button";
		play.className = "si-video-play";
		play.setAttribute("aria-label", "Play the Spin It video");
		play.style.backgroundImage = "url(https://i.ytimg.com/vi/" + encodeURIComponent(youtubeId) + "/hqdefault.jpg)";
		play.addEventListener("click", function(){
			var iframe = document.createElement("iframe");
			iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(youtubeId) + "?autoplay=1&rel=0";
			iframe.title = "Spin It video";
			iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
			iframe.allowFullscreen = true;
			frame.innerHTML = "";
			frame.appendChild(iframe);
		});
		frame.appendChild(play);
	}

	openButton.addEventListener("click", function(){
		showThumbnail();
		dialog.showModal();
	});

	dialog.querySelector(".si-video-close").addEventListener("click", function(){ dialog.close(); });
	// Clicking the dark area outside the video closes it
	dialog.addEventListener("click", function(event){
		if(event.target === dialog){ dialog.close(); }
	});
	// Stop the video when the pop-up closes
	dialog.addEventListener("close", function(){
		if(youtubeId){ frame.innerHTML = ""; }
		openButton.focus();
	});

	// ---------- "Coming soon" pop-up for the sell sheet and rules ----------
	var soon = document.getElementById("soon-dialog");
	var soonMessage = document.getElementById("soon-message");
	var soonOpener = null;
	document.querySelectorAll("[data-soon]").forEach(function(button){
		button.addEventListener("click", function(){
			soonMessage.textContent = button.getAttribute("data-soon");
			soonOpener = button;
			soon.showModal();
		});
	});
	soon.querySelector(".si-video-close").addEventListener("click", function(){ soon.close(); });
	soon.addEventListener("click", function(event){
		if(event.target === soon){ soon.close(); }
	});
	soon.addEventListener("close", function(){
		if(soonOpener){ soonOpener.focus(); }
	});
})();
