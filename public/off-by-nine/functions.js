// Off by Nine. Every page uses these functions

let skipped = []; // Lines without a number

const results = window.document.querySelector('#results');
const answer = window.document.querySelector('#answer');
const tape = window.document.querySelector('#tape');

// Create function to start with a blank tape
function clearTape()
{
    answer.textContent = '';
    tape.innerHTML = '';
    skipped = [];
}

// Create function to turn $1,850.00 into 185000. Cents are easier to add
function toCents(text)
{
    let number = text.replaceAll('$', '').replaceAll(',', '');

    // Accountants put negative numbers in parentheses
    if (number.startsWith('('))
    {
        number = number.replace('(', '-').replace(')', '');
    }

    return Math.round(number * 100);
}

// Create function to turn 185000 into $1,850.00
function toMoney(cents)
{
    return (cents / 100).toLocaleString('en-US', {style: 'currency', currency: 'USD'});
}

// Create function to read the lines in a box
function readLines(box)
{
    let lines = [];

    box.value.split('\n').forEach(function(text)
    {
        // Skip blank lines
        if (text.trim() == '')
        {
            return;
        }

        // The last word is the amount. The other words are the name
        let words = text.replaceAll('$', '').trim().split(/\s+/);
        let amount = toCents(words.pop());

        if (isNaN(amount))
        {
            skipped.push(text.trim());
        }
        else
        {
            lines.push({number: lines.length + 1, name: words.join(' '), amount: amount});
        }
    });

    return lines;
}

// Create function to add up the lines
function addLines(lines)
{
    let total = 0;

    lines.forEach(function(line)
    {
        total = total + line.amount;
    });

    return total;
}

// Create function to swap a digit with the next one, like 45 and 54
function swapDigits(number, place)
{
    let digits = String(number).split('');
    let digit = digits[place];

    digits[place] = digits[place + 1];
    digits[place + 1] = digit;

    return Number(digits.join(''));
}

// Create function to see if swapping two digits fixes the number
function isSwapped(number, fixed)
{
    let found = false;

    for (let place = 0; place < String(number).length - 1; place++)
    {
        if (swapDigits(number, place) == fixed)
        {
            found = true;
        }
    }

    return found;
}

// Create function to name the mistake
function findMistake(number, fixed)
{
    let guess = 'Maybe ' + toMoney(fixed) + '? ';

    if (number == fixed)
    {
        return '';
    }
    else if (fixed == 0)
    {
        return 'Is this line extra, or in here twice?';
    }
    else if (fixed == -number)
    {
        return 'Wrong side or wrong sign?';
    }
    else if (fixed == number * 10 || fixed == number * 100 || number == fixed * 10 || number == fixed * 100)
    {
        return guess + 'The decimal point looks off.';
    }
    else if (isSwapped(number, fixed) == true)
    {
        return guess + 'Two digits look swapped.';
    }
    else
    {
        return '';
    }
}

// Create function to print a line on the tape
function printLine(name, amount)
{
    let row = tape.insertRow();
    row.insertCell().textContent = name;
    row.insertCell().textContent = toMoney(amount);
    return row;
}

// Create function to print words on the tape, like a red note or a title
function printWords(words, className)
{
    let cell = tape.insertRow().insertCell();
    cell.textContent = words;
    cell.className = className;
    cell.colSpan = 2;
}

// Create function to print the lines and circle the ones that look wrong
function checkLines(lines, offBy, place)
{
    let suspects = [];

    lines.forEach(function(line)
    {
        let row = printLine(line.number + '. ' + line.name, line.amount);

        // What would this number have to be to fix the total?
        let fixed = line.amount - offBy;
        let mistake = findMistake(line.amount, fixed);

        if (mistake != '')
        {
            row.className = 'circled';
            printWords(mistake, 'note');
            suspects.push(place + line.number);
        }
    });

    return suspects;
}

// Create function to list the lines that were skipped
function printSkipped()
{
    if (skipped.length > 0)
    {
        printWords('Skipped, no number at the end: ' + skipped.join(', '), 'note');
    }
}

// Create function to write the answer
function writeAnswer(offBy, suspects)
{
    let difference = toMoney(Math.abs(offBy));

    if (offBy == 0)
    {
        answer.textContent = 'It matches. Nothing to fix!';
    }
    else if (suspects.length > 0)
    {
        answer.textContent = 'Off by ' + difference + '. Look at ' + suspects.join(' or ') + '.';
    }
    else
    {
        answer.textContent = 'Off by ' + difference + ', but nothing stands out. Check for a missing line, a wrong digit or two mistakes at once.';
    }
}
