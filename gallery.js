// Adds a strip of thumbnails under the lightbox for the "Other Creations" gallery.
// Lightbox2 has no thumbnail option, so this wraps its changeImage method.
$(function(){
	var GALLERY_PATH = "/images/gallery/";
	var STRIP_SPACE = 115; // vertical room the strip needs at the bottom of the window, in px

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

	// Height the caption block will take up when it's the given width
	var $measure = null;
	function captionHeight(title, width){
		if(!$measure){
			$measure = $('<div class="lb-dataContainer" aria-hidden="true" style="position:absolute; left:-9999px; top:0; visibility:hidden;">' +
				'<div class="lb-data"><div class="lb-details"><span class="lb-caption"></span><span class="lb-number">Image 1 of 1</span></div></div></div>')
				.appendTo(lightbox.$lightbox);
		}
		$measure.width(width);
		$measure.find(".lb-caption").html(title || "");
		return $measure.outerHeight(true);
	}

	// Largest image height that leaves room for the caption and the strip
	function fitHeight(self, imageNumber){
		var available = $(window).height() - self.options.positionFromTop - STRIP_SPACE;
		var maxWidth = $(window).width() - 40;
		var thumb = $strip.children().eq(imageNumber).find("img")[0];
		var ratio = (thumb && thumb.naturalHeight) ? thumb.naturalWidth / thumb.naturalHeight : 16 / 9;
		var height = available - 60;
		// The caption gets narrower (and taller) as the image shrinks, so settle it in a few passes
		for(var pass = 0; pass < 3; pass++){
			var width = Math.min(maxWidth, height * ratio) + 8;
			height = available - 18 - captionHeight(self.album[imageNumber].title, width);
		}
		return Math.max(150, Math.floor(height));
	}

	lightbox.changeImage = function(imageNumber){
		if(isGallery(this.album)){
			if(stripAlbum !== this.album){
				buildStrip(this.album);
			}
			// Leave room for the caption and the strip when the image is fitted to the window
			this.options.maxHeight = fitHeight(this, imageNumber);
			$strip.show();
			highlight(imageNumber);
		} else {
			delete this.options.maxHeight;
			if($strip){ $strip.hide(); }
		}
		return originalChangeImage.call(this, imageNumber);
	};
});
