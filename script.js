"use strict";

const binaire = document.getElementById("Binaire");
const decimal = document.getElementById("Decimal");
const hexadecimal = document.getElementById("Hexadecimal");
const strings = document.getElementById("Text");
const bouttonDeConvertion = document.getElementById("bt");
const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });

let sourceField = strings;

function parseBytes(value, radix, pattern) {
    const trimmedValue = value.trim();
    if (!trimmedValue) {
        return [];
    }

    return trimmedValue.split(/\s+/).map((token) => {
        if (!pattern.test(token)) {
            throw new Error("Sépare les octets par des espaces et utilise le format indiqué.");
        }

        const byte = Number.parseInt(token, radix);
        if (byte > 255) {
            throw new Error("Chaque octet doit avoir une valeur comprise entre 0 et 255.");
        }
        return byte;
    });
}

function showBytes(bytes, source) {
    const text = decoder.decode(new Uint8Array(bytes));

    if (source !== binaire) {
        binaire.value = bytes.map((byte) => byte.toString(2)).join(" ");
    }
    if (source !== decimal) {
        decimal.value = bytes.join(" ");
    }
    if (source !== hexadecimal) {
        hexadecimal.value = bytes.map((byte) => byte.toString(16).padStart(2, "0").toUpperCase()).join(" ");
    }
    if (source !== strings) {
        strings.value = text;
    }
}

function clearOtherFields(source) {
    for (const field of [binaire, decimal, hexadecimal, strings]) {
        if (field !== source) {
            field.value = "";
        }
    }
}

function fitInputText(field) {
    const styles = getComputedStyle(field);
    const baseFontSize = Number.parseFloat(field.dataset.baseFontSize || styles.fontSize);
    field.dataset.baseFontSize = String(baseFontSize);

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    context.font = `${baseFontSize}px ${styles.fontFamily}`;

    const padding = Number.parseFloat(styles.paddingLeft) + Number.parseFloat(styles.paddingRight);
    const availableWidth = field.clientWidth - padding - 8;
    const textWidth = context.measureText(field.value).width;
    const fontSize = textWidth > availableWidth && textWidth > 0
        ? Math.max(10, baseFontSize * availableWidth / textWidth)
        : baseFontSize;

    field.style.fontSize = `${fontSize}px`;
}

function fitAllInputText() {
    for (const field of [binaire, decimal, hexadecimal, strings]) {
        fitInputText(field);
    }
}

function convertFrom(field) {
    field.setCustomValidity("");

    if (!field.value.trim()) {
        binaire.value = "";
        decimal.value = "";
        hexadecimal.value = "";
        strings.value = "";
        return;
    }

    try {
        let bytes;
        if (field === strings) {
            bytes = [...encoder.encode(strings.value)];
        } else if (field === binaire) {
            bytes = parseBytes(binaire.value, 2, /^[01]{1,8}$/);
        } else if (field === decimal) {
            bytes = parseBytes(decimal.value, 10, /^\d{1,3}$/);
        } else {
            bytes = parseBytes(hexadecimal.value, 16, /^[\da-fA-F]{1,2}$/);
        }
        showBytes(bytes, field);
    } catch (error) {
        clearOtherFields(field);
        const message = error instanceof TypeError
            ? "Les octets ne forment pas un texte UTF-8 valide."
            : error.message;
        field.setCustomValidity(message);
        field.reportValidity();
    }
}

for (const field of [binaire, decimal, hexadecimal, strings]) {
    field.addEventListener("input", () => {
        sourceField = field;
        convertFrom(field);
        fitAllInputText();
    });
    field.addEventListener("focus", () => {
        sourceField = field;
    });
}

bouttonDeConvertion.addEventListener("click", () => {
    convertFrom(sourceField);
    fitAllInputText();
});

window.addEventListener("resize", fitAllInputText);
fitAllInputText();
