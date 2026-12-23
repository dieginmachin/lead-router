// Draws the 0/1 strip and gives every command a Copy button.
document.getElementById("texture").innerHTML = texture();
document.querySelectorAll(".cmd").forEach(box => {
  const b = Object.assign(document.createElement("button"), { type: "button", textContent: "Copy" });
  b.onclick = async () => { try { await navigator.clipboard.writeText(box.querySelector("pre").textContent); b.textContent = "Copied"; } catch { getSelection().selectAllChildren(box.querySelector("pre")); b.textContent = "Selected"; } setTimeout(() => b.textContent = "Copy", 1600); };
  box.append(b);
});
