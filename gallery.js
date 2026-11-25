// Adds a strip of thumbnails under the lightbox for the "Other Creations" gallery.
// Lightbox2 has no thumbnail option, so this wraps its changeImage method.
$(function(){
	var GALLERY_PATH = "/images/gallery/";
	var STRIP_SPACE = 100; // vertical room the strip needs below the image, in px

	var originalChangeImage = lightbox.changeImage;
	var $strip = null;
	var stripAlbum = null;

	function isGallery(album){
		return album.length > 0 && album[0].link.indexOf(GALLERY_PATH) !== -1;
	}

	function thumbFor(link){
		return link.replace(GALLERY_PATH, GALLERY_PATH + "thumbs/");
	}

	function buildStrip(album){
		if(!$strip){
			$strip = $('<div class="lb-thumbs" aria-label="Gallery thumbnails"></div>').appendTo(lightbox.$lightbox);
		}
		$strip.empty();
		$.each(album, function(i, image){
			var label = $("<div>").html(image.title || "").text();
			$('<button type="button" class="lb-thumb"></button>')
				.attr("aria-label", "Show image " + (i + 1) + ": " + label)
				.append($('<img alt="" loading="lazy"/>').attr("src", thumbFor(image.link)))
				.on("click", function(){
					if(i !== lightbox.currentImageIndex){
						lightbox.changeImage(i);
					}
					return false;
				})
				.appendTo($strip);
		});
		stripAlbum = album;
	}

	function highlight(index){
		var $thumbs = $strip.children().removeClass("active").removeAttr("aria-current");
		var $active = $thumbs.eq(index).addClass("active").attr("aria-current", "true");
		// Keep the current thumbnail centred in the strip
		var el = $active[0];
		if(el){
			$strip.stop().animate({
				scrollLeft: el.offsetLeft - ($strip[0].clientWidth - el.offsetWidth) / 2
			}, 300);
		}
	}

	lightbox.changeImage = function(imageNumber){
		if(isGallery(this.album)){
			// Leave room for the strip when the image is fitted to the window
			this.options.maxHeight = Math.max(150, $(window).height() - this.options.positionFromTop - STRIP_SPACE - 90);
			if(stripAlbum !== this.album){
				buildStrip(this.album);
			}
			$strip.show();
			highlight(imageNumber);
		} else {
			delete this.options.maxHeight;
			if($strip){ $strip.hide(); }
		}
		return originalChangeImage.call(this, imageNumber);
	};
});
