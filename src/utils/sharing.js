import { useToast } from "@feral-auth/vue-components";

/** Copies `text`, and says that it did, or that it couldn't: a browser can refuse the clipboard. */
export async function copyText(text, { copied, failed }) {
    try {
        await navigator.clipboard.writeText(text);
        useToast().success(copied);
    } catch (err) {
        console.error(err);
        useToast().danger(failed);
    }
}

/**
 * Shares the address of a page in the app: `to` is as the router takes it. By
 * the phone's own share sheet. A computer can have one too, but there a copied
 * link is quicker.
 */
export async function shareLink(router, { title, to }) {
    const url = new URL(router.resolve(to).href, window.location.origin).href;
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
        try {
            await navigator.share({ title, url });
            return;
        } catch (err) {
            // Closed without choosing: nothing went wrong
            if (err.name === 'AbortError') {
                return;
            }
            console.error(err);
        }
    }
    await copyText(url, { copied: 'Link copied', failed: 'Unable to copy the link' });
}
