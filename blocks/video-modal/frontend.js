/**
 * Video Modal Block Frontend
 *
 * Handles modal creation and video playback
 * 
 * PUBLIC API:
 * - window.MAWVideoModal.bindTriggerById('your-element-id')
 *   Manually bind an external trigger element (useful for dynamically added elements)
 */

// Prevent duplicate initialization
if (window.MAWVideoModalInitialized) {
    // Already initialized, skip
} else {
    window.MAWVideoModalInitialized = true;

    class MAWVideoModal {
        constructor() {
            this.modals = new Map();
            this.activeModal = null;
            this.isOpening = false;
            this.pendingExternalTriggers = []; // Track triggers not found yet
            this.boundExternalTriggers = new Set(); // Track already bound triggers
            this.init();
        }

    init() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.onReady());
        } else {
            this.onReady();
        }
    }

    onReady() {
        this.initVideoModals();
        this.bindGlobalEvents();
        
        // Retry binding external triggers after a short delay
        // This helps with elements that are added shortly after page load
        setTimeout(() => this.retryPendingExternalTriggers(), 100);
        setTimeout(() => this.retryPendingExternalTriggers(), 500);
        setTimeout(() => this.retryPendingExternalTriggers(), 1000);
    }

    initVideoModals() {
        const triggers = document.querySelectorAll('.maw-video-modal');

        triggers.forEach((block, index) => {
            const trigger = block.querySelector('.maw-video-modal__trigger');
            const externalTriggerId = block.dataset.externalTriggerId;

            // Skip if no trigger element and no external trigger ID
            if (!trigger && !externalTriggerId) return;

            const modalId = `maw-video-modal-${index}`;
            const config = {
                videoSource: block.dataset.videoSource || 'self-hosted',
                videoUrl: block.dataset.videoUrl || '',
                youtubeId: block.dataset.youtubeId || '',
                embedCode: block.dataset.embedCode || '',
                aspectRatio: block.dataset.aspectRatio || '16:9',
                modalSize: block.dataset.modalSize || 'large',
                autoplay: block.dataset.autoplay === 'true',
                overlayColor: block.dataset.overlayColor || '#000000',
                overlayOpacity: parseFloat(block.dataset.overlayOpacity) || 0.6
            };

            // Store configuration
            this.modals.set(modalId, config);

            // Check if cover trigger should be disabled
            const disableCoverTrigger = block.dataset.disableCoverTrigger === 'true';

            // Bind click event to the cover image trigger (if it exists and not disabled)
            if (trigger && !disableCoverTrigger) {
                trigger.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    // Prevent opening multiple modals or opening while already opening
                    if (!this.isOpening && !this.activeModal) {
                        this.openModal(modalId, config);
                    }
                });

                // Bind keyboard events for accessibility
                trigger.addEventListener('keydown', (e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && !this.isOpening && !this.activeModal) {
                        e.preventDefault();
                        e.stopPropagation();
                        this.openModal(modalId, config);
                    }
                });
            }

            // Bind external trigger if specified
            if (externalTriggerId) {
                this.bindExternalTrigger(externalTriggerId, modalId, config);
            }
        });
    }

    /**
     * Bind an external trigger element to open a video modal
     * @param {string} triggerId - The ID of the trigger element
     * @param {string} modalId - The modal ID to open
     * @param {object} config - The modal configuration
     */
    bindExternalTrigger(triggerId, modalId, config) {
        // Skip if already bound
        if (this.boundExternalTriggers.has(triggerId)) {
            return true;
        }

        const externalTrigger = document.getElementById(triggerId);
        if (externalTrigger) {
            externalTrigger.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!this.isOpening && !this.activeModal) {
                    this.openModal(modalId, config);
                }
            });

            externalTrigger.addEventListener('keydown', (e) => {
                if ((e.key === 'Enter' || e.key === ' ') && !this.isOpening && !this.activeModal) {
                    e.preventDefault();
                    e.stopPropagation();
                    this.openModal(modalId, config);
                }
            });

            // Mark as bound
            this.boundExternalTriggers.add(triggerId);
            
            // Remove from pending if it was there
            this.pendingExternalTriggers = this.pendingExternalTriggers.filter(
                item => item.triggerId !== triggerId
            );
            
            return true;
        } else {
            // Add to pending list if not already there
            const alreadyPending = this.pendingExternalTriggers.some(
                item => item.triggerId === triggerId
            );
            
            if (!alreadyPending) {
                this.pendingExternalTriggers.push({ triggerId, modalId, config });
                console.warn(`MAW Video Modal: External trigger element with ID "${triggerId}" not found yet. Will retry...`);
            }
            
            return false;
        }
    }

    /**
     * Retry binding external triggers that weren't found initially
     */
    retryPendingExternalTriggers() {
        if (this.pendingExternalTriggers.length === 0) {
            return;
        }

        // Try to bind each pending trigger
        this.pendingExternalTriggers.forEach(({ triggerId, modalId, config }) => {
            this.bindExternalTrigger(triggerId, modalId, config);
        });

        // Log warning for any still-pending triggers
        if (this.pendingExternalTriggers.length > 0) {
            console.warn(
                'MAW Video Modal: Still waiting for external triggers:',
                this.pendingExternalTriggers.map(item => item.triggerId)
            );
        }
    }

    /**
     * Public API: Manually bind an external trigger by ID
     * Useful for dynamically added elements
     * @param {string} triggerId - The ID of the trigger element
     */
    bindTriggerById(triggerId) {
        // Find the modal configuration for this trigger
        const pending = this.pendingExternalTriggers.find(
            item => item.triggerId === triggerId
        );
        
        if (pending) {
            return this.bindExternalTrigger(pending.triggerId, pending.modalId, pending.config);
        } else {
            console.warn(`MAW Video Modal: No video modal configured for trigger ID "${triggerId}"`);
            return false;
        }
    }

    bindGlobalEvents() {
        // Close on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.activeModal) {
                this.closeModal();
            }
        });
    }

    hexToRgba(hex, alpha) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    /**
     * Process embed code to add autoplay support for various providers
     * @param {string} embedCode - The original iframe embed code
     * @param {boolean} autoplay - Whether autoplay should be enabled
     * @returns {string} - Modified embed code
     */
    processEmbedCode(embedCode, autoplay) {
        // Extract the src attribute from the iframe
        const srcMatch = embedCode.match(/src=["']([^"']+)["']/);
        if (!srcMatch) {
            // If we can't parse the src, just add the class and return
            return embedCode.replace('<iframe', '<iframe class="maw-video-modal-overlay__iframe"');
        }

        let src = srcMatch[1];
        
        if (autoplay) {
            // Detect provider and add appropriate autoplay parameter
            if (src.includes('wistia.com') || src.includes('wistia.net')) {
                // Wistia uses autoplay=true or autoplay=1
                src = this.addUrlParam(src, 'autoplay', 'true');
            } else if (src.includes('vimeo.com')) {
                // Vimeo uses autoplay=1
                src = this.addUrlParam(src, 'autoplay', '1');
            } else if (src.includes('dailymotion.com')) {
                // Dailymotion uses autoplay=1
                src = this.addUrlParam(src, 'autoplay', '1');
            } else {
                // Generic fallback
                src = this.addUrlParam(src, 'autoplay', '1');
            }
        }

        // Replace the src in the embed code
        let modifiedEmbed = embedCode.replace(/src=["']([^"']+)["']/, `src="${src}"`);
        
        // Add the class
        modifiedEmbed = modifiedEmbed.replace('<iframe', '<iframe class="maw-video-modal-overlay__iframe"');
        
        // Add allow="autoplay" attribute if not present
        if (autoplay && !modifiedEmbed.includes('allow=')) {
            modifiedEmbed = modifiedEmbed.replace('<iframe', '<iframe allow="autoplay; fullscreen"');
        } else if (autoplay && !modifiedEmbed.match(/allow=["'][^"']*autoplay/)) {
            // Add autoplay to existing allow attribute
            modifiedEmbed = modifiedEmbed.replace(/allow=["']([^"']+)["']/, (match, allowValue) => {
                return `allow="${allowValue}; autoplay"`;
            });
        }

        return modifiedEmbed;
    }

    /**
     * Add or update a URL parameter
     * @param {string} url - The URL to modify
     * @param {string} param - The parameter name
     * @param {string} value - The parameter value
     * @returns {string} - Modified URL
     */
    addUrlParam(url, param, value) {
        const separator = url.includes('?') ? '&' : '?';
        // Check if param already exists
        const paramRegex = new RegExp(`[?&]${param}=([^&]*)`);
        if (paramRegex.test(url)) {
            // Replace existing param
            return url.replace(paramRegex, `$1${param}=${value}`);
        }
        // Add new param
        return `${url}${separator}${param}=${value}`;
    }

    createModalElement(config) {
        const aspectClass = `maw-video-modal-overlay--aspect-${config.aspectRatio.replace(':', '-')}`;
        const sizeClass = `maw-video-modal-overlay--${config.modalSize}`;

        const modal = document.createElement('div');
        modal.className = `maw-video-modal-overlay ${aspectClass} ${sizeClass}`;
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-label', 'Video player');
        modal.style.backgroundColor = this.hexToRgba(config.overlayColor, config.overlayOpacity);

        let videoElement = '';

        if (config.videoSource === 'youtube' && config.youtubeId) {
            const autoplayParam = config.autoplay ? '1' : '0';
            videoElement = `
                <iframe 
                    class="maw-video-modal-overlay__iframe"
                    src="https://www.youtube.com/embed/${config.youtubeId}?autoplay=${autoplayParam}&rel=0&modestbranding=1"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowfullscreen
                ></iframe>
            `;
        } else if (config.videoSource === 'embed' && config.embedCode) {
            // Parse and modify the embed code to support autoplay
            videoElement = this.processEmbedCode(config.embedCode, config.autoplay);
        } else if (config.videoUrl) {
            const autoplayAttr = config.autoplay ? 'autoplay' : '';
            videoElement = `
                <video 
                    class="maw-video-modal-overlay__video"
                    src="${config.videoUrl}"
                    controls
                    ${autoplayAttr}
                    playsinline
                ></video>
            `;
        }

        modal.innerHTML = `
            <div class="maw-video-modal-overlay__content">
                <button 
                    class="maw-video-modal-overlay__close" 
                    type="button" 
                    aria-label="Close video"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                        <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                    </svg>
                </button>
                <div class="maw-video-modal-overlay__video-wrapper">
                    ${videoElement}
                </div>
            </div>
        `;

        return modal;
    }

    openModal(modalId, config) {
        // Prevent opening if already opening or modal is active
        if (this.isOpening || this.activeModal) {
            return;
        }

        this.isOpening = true;

        // Close any existing modal
        if (this.activeModal) {
            this.closeModal();
        }

        // Create and append modal
        const modal = this.createModalElement(config);
        document.body.appendChild(modal);
        document.body.classList.add('maw-video-modal-open');

        // Store reference
        this.activeModal = {
            id: modalId,
            element: modal
        };

        // Trigger animation
        requestAnimationFrame(() => {
            modal.classList.add('maw-video-modal-overlay--open');
            this.isOpening = false;
        });

        // Bind close events
        const closeButton = modal.querySelector('.maw-video-modal-overlay__close');
        closeButton.addEventListener('click', () => this.closeModal());

        // Close on background click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeModal();
            }
        });

        // Focus close button for accessibility
        closeButton.focus();

        // Start video if self-hosted and autoplay
        if (config.videoSource === 'self-hosted' && config.autoplay) {
            const video = modal.querySelector('video');
            if (video) {
                video.play().catch((err) => {
                    console.warn('MAW Video Modal: Autoplay failed', err);
                });
            }
        }
    }

    closeModal() {
        if (!this.activeModal) return;

        const modal = this.activeModal.element;

        // Stop video playback
        const video = modal.querySelector('video');
        const iframe = modal.querySelector('iframe');

        if (video) {
            video.pause();
            video.src = '';
        }

        if (iframe) {
            iframe.src = '';
        }

        // Animate out
        modal.classList.remove('maw-video-modal-overlay--open');

        // Remove after animation
        setTimeout(() => {
            modal.remove();
            document.body.classList.remove('maw-video-modal-open');
        }, 300);

        this.activeModal = null;
    }
}

    // Initialize and expose globally
    window.MAWVideoModal = window.MAWVideoModal || new MAWVideoModal();
} // End guard