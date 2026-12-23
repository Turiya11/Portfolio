// Sends a visitor's note to the private Google Sheet (tools/garden-notes/Code.gs). The garden form and the brainboard's
// stickies both use it, and the sheet's address lives on the garden form: data-notes-url in index.html.
// It answers false only when the note didn't get there.
export const notesUrl = () => document.querySelector(".gf-form")?.dataset.notesUrl || ""

export async function sendNote(note, name = "", website = "") {
    const url = notesUrl()
    if (!url) return true
    try {
        const res = await fetch(url, { method: "POST", body: new URLSearchParams({ note, name, website }) })
        return (await res.json()).ok === true
    } catch {
        return false
    }
}
