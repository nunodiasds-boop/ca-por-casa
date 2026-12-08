// GERADO por scripts/motor-deno.mjs a partir de src/core/servidor.ts. Não editar à mão.
// deno-lint-ignore-file
// @ts-nocheck
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/locale/en-US/_lib/formatDistance.js
var formatDistanceLocale = {
	lessThanXSeconds: {
		one: "less than a second",
		other: "less than {{count}} seconds"
	},
	xSeconds: {
		one: "1 second",
		other: "{{count}} seconds"
	},
	halfAMinute: "half a minute",
	lessThanXMinutes: {
		one: "less than a minute",
		other: "less than {{count}} minutes"
	},
	xMinutes: {
		one: "1 minute",
		other: "{{count}} minutes"
	},
	aboutXHours: {
		one: "about 1 hour",
		other: "about {{count}} hours"
	},
	xHours: {
		one: "1 hour",
		other: "{{count}} hours"
	},
	xDays: {
		one: "1 day",
		other: "{{count}} days"
	},
	aboutXWeeks: {
		one: "about 1 week",
		other: "about {{count}} weeks"
	},
	xWeeks: {
		one: "1 week",
		other: "{{count}} weeks"
	},
	aboutXMonths: {
		one: "about 1 month",
		other: "about {{count}} months"
	},
	xMonths: {
		one: "1 month",
		other: "{{count}} months"
	},
	aboutXYears: {
		one: "about 1 year",
		other: "about {{count}} years"
	},
	xYears: {
		one: "1 year",
		other: "{{count}} years"
	},
	overXYears: {
		one: "over 1 year",
		other: "over {{count}} years"
	},
	almostXYears: {
		one: "almost 1 year",
		other: "almost {{count}} years"
	}
};
var formatDistance = (token, count, options) => {
	let result;
	const tokenValue = formatDistanceLocale[token];
	if (typeof tokenValue === "string") result = tokenValue;
	else if (count === 1) result = tokenValue.one;
	else result = tokenValue.other.replace("{{count}}", count.toString());
	if (options?.addSuffix) {
		if (options.comparison && options.comparison > 0) return "in " + result;
		else return result + " ago";
	}
	return result;
};
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/locale/_lib/buildFormatLongFn.js
function buildFormatLongFn(args) {
	return (options = {}) => {
		const width = options.width ? String(options.width) : args.defaultWidth;
		return args.formats[width] || args.formats[args.defaultWidth];
	};
}
var formatLong = {
	date: buildFormatLongFn({
		formats: {
			full: "EEEE, MMMM do, y",
			long: "MMMM do, y",
			medium: "MMM d, y",
			short: "MM/dd/yyyy"
		},
		defaultWidth: "full"
	}),
	time: buildFormatLongFn({
		formats: {
			full: "h:mm:ss a zzzz",
			long: "h:mm:ss a z",
			medium: "h:mm:ss a",
			short: "h:mm a"
		},
		defaultWidth: "full"
	}),
	dateTime: buildFormatLongFn({
		formats: {
			full: "{{date}} 'at' {{time}}",
			long: "{{date}} 'at' {{time}}",
			medium: "{{date}}, {{time}}",
			short: "{{date}}, {{time}}"
		},
		defaultWidth: "full"
	})
};
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/locale/en-US/_lib/formatRelative.js
var formatRelativeLocale = {
	lastWeek: "'last' eeee 'at' p",
	yesterday: "'yesterday at' p",
	today: "'today at' p",
	tomorrow: "'tomorrow at' p",
	nextWeek: "eeee 'at' p",
	other: "P"
};
var formatRelative = (token, _date, _baseDate, _options) => formatRelativeLocale[token];
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/locale/_lib/buildLocalizeFn.js
/**
* The localize function argument callback which allows to convert raw value to
* the actual type.
*
* @param value - The value to convert
*
* @returns The converted value
*/
/**
* The map of localized values for each width.
*/
/**
* The index type of the locale unit value. It types conversion of units of
* values that don't start at 0 (i.e. quarters).
*/
/**
* Converts the unit value to the tuple of values.
*/
/**
* The tuple of localized era values. The first element represents BC,
* the second element represents AD.
*/
/**
* The tuple of localized quarter values. The first element represents Q1.
*/
/**
* The tuple of localized day values. The first element represents Sunday.
*/
/**
* The tuple of localized month values. The first element represents January.
*/
function buildLocalizeFn(args) {
	return (value, options) => {
		const context = options?.context ? String(options.context) : "standalone";
		let valuesArray;
		if (context === "formatting" && args.formattingValues) {
			const defaultWidth = args.defaultFormattingWidth || args.defaultWidth;
			const width = options?.width ? String(options.width) : defaultWidth;
			valuesArray = args.formattingValues[width] || args.formattingValues[defaultWidth];
		} else {
			const defaultWidth = args.defaultWidth;
			const width = options?.width ? String(options.width) : args.defaultWidth;
			valuesArray = args.values[width] || args.values[defaultWidth];
		}
		const index = args.argumentCallback ? args.argumentCallback(value) : value;
		return valuesArray[index];
	};
}
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/locale/en-US/_lib/localize.js
var eraValues = {
	narrow: ["B", "A"],
	abbreviated: ["BC", "AD"],
	wide: ["Before Christ", "Anno Domini"]
};
var quarterValues = {
	narrow: [
		"1",
		"2",
		"3",
		"4"
	],
	abbreviated: [
		"Q1",
		"Q2",
		"Q3",
		"Q4"
	],
	wide: [
		"1st quarter",
		"2nd quarter",
		"3rd quarter",
		"4th quarter"
	]
};
var monthValues = {
	narrow: [
		"J",
		"F",
		"M",
		"A",
		"M",
		"J",
		"J",
		"A",
		"S",
		"O",
		"N",
		"D"
	],
	abbreviated: [
		"Jan",
		"Feb",
		"Mar",
		"Apr",
		"May",
		"Jun",
		"Jul",
		"Aug",
		"Sep",
		"Oct",
		"Nov",
		"Dec"
	],
	wide: [
		"January",
		"February",
		"March",
		"April",
		"May",
		"June",
		"July",
		"August",
		"September",
		"October",
		"November",
		"December"
	]
};
var dayValues = {
	narrow: [
		"S",
		"M",
		"T",
		"W",
		"T",
		"F",
		"S"
	],
	short: [
		"Su",
		"Mo",
		"Tu",
		"We",
		"Th",
		"Fr",
		"Sa"
	],
	abbreviated: [
		"Sun",
		"Mon",
		"Tue",
		"Wed",
		"Thu",
		"Fri",
		"Sat"
	],
	wide: [
		"Sunday",
		"Monday",
		"Tuesday",
		"Wednesday",
		"Thursday",
		"Friday",
		"Saturday"
	]
};
var dayPeriodValues = {
	narrow: {
		am: "a",
		pm: "p",
		midnight: "mi",
		noon: "n",
		morning: "morning",
		afternoon: "afternoon",
		evening: "evening",
		night: "night"
	},
	abbreviated: {
		am: "AM",
		pm: "PM",
		midnight: "midnight",
		noon: "noon",
		morning: "morning",
		afternoon: "afternoon",
		evening: "evening",
		night: "night"
	},
	wide: {
		am: "a.m.",
		pm: "p.m.",
		midnight: "midnight",
		noon: "noon",
		morning: "morning",
		afternoon: "afternoon",
		evening: "evening",
		night: "night"
	}
};
var formattingDayPeriodValues = {
	narrow: {
		am: "a",
		pm: "p",
		midnight: "mi",
		noon: "n",
		morning: "in the morning",
		afternoon: "in the afternoon",
		evening: "in the evening",
		night: "at night"
	},
	abbreviated: {
		am: "AM",
		pm: "PM",
		midnight: "midnight",
		noon: "noon",
		morning: "in the morning",
		afternoon: "in the afternoon",
		evening: "in the evening",
		night: "at night"
	},
	wide: {
		am: "a.m.",
		pm: "p.m.",
		midnight: "midnight",
		noon: "noon",
		morning: "in the morning",
		afternoon: "in the afternoon",
		evening: "in the evening",
		night: "at night"
	}
};
var ordinalNumber = (dirtyNumber, _options) => {
	const number = Number(dirtyNumber);
	const rem100 = number % 100;
	if (rem100 > 20 || rem100 < 10) switch (rem100 % 10) {
		case 1: return number + "st";
		case 2: return number + "nd";
		case 3: return number + "rd";
	}
	return number + "th";
};
var localize = {
	ordinalNumber,
	era: buildLocalizeFn({
		values: eraValues,
		defaultWidth: "wide"
	}),
	quarter: buildLocalizeFn({
		values: quarterValues,
		defaultWidth: "wide",
		argumentCallback: (quarter) => quarter - 1
	}),
	month: buildLocalizeFn({
		values: monthValues,
		defaultWidth: "wide"
	}),
	day: buildLocalizeFn({
		values: dayValues,
		defaultWidth: "wide"
	}),
	dayPeriod: buildLocalizeFn({
		values: dayPeriodValues,
		defaultWidth: "wide",
		formattingValues: formattingDayPeriodValues,
		defaultFormattingWidth: "wide"
	})
};
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/locale/_lib/buildMatchFn.js
function buildMatchFn(args) {
	return (string, options = {}) => {
		const width = options.width;
		const matchPattern = width && args.matchPatterns[width] || args.matchPatterns[args.defaultMatchWidth];
		const matchResult = string.match(matchPattern);
		if (!matchResult) return null;
		const matchedString = matchResult[0];
		const parsePatterns = width && args.parsePatterns[width] || args.parsePatterns[args.defaultParseWidth];
		const key = Array.isArray(parsePatterns) ? findIndex(parsePatterns, (pattern) => pattern.test(matchedString)) : findKey(parsePatterns, (pattern) => pattern.test(matchedString));
		let value;
		value = args.valueCallback ? args.valueCallback(key) : key;
		value = options.valueCallback ? options.valueCallback(value) : value;
		const rest = string.slice(matchedString.length);
		return {
			value,
			rest
		};
	};
}
function findKey(object, predicate) {
	for (const key in object) if (Object.prototype.hasOwnProperty.call(object, key) && predicate(object[key])) return key;
}
function findIndex(array, predicate) {
	for (let key = 0; key < array.length; key++) if (predicate(array[key])) return key;
}
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/locale/_lib/buildMatchPatternFn.js
function buildMatchPatternFn(args) {
	return (string, options = {}) => {
		const matchResult = string.match(args.matchPattern);
		if (!matchResult) return null;
		const matchedString = matchResult[0];
		const parseResult = string.match(args.parsePattern);
		if (!parseResult) return null;
		let value = args.valueCallback ? args.valueCallback(parseResult[0]) : parseResult[0];
		value = options.valueCallback ? options.valueCallback(value) : value;
		const rest = string.slice(matchedString.length);
		return {
			value,
			rest
		};
	};
}
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/locale/en-US.js
/**
* @category Locales
* @summary English locale (United States).
* @language English
* @iso-639-2 eng
* @author Sasha Koss [@kossnocorp](https://github.com/kossnocorp)
* @author Lesha Koss [@leshakoss](https://github.com/leshakoss)
*/
var enUS = {
	code: "en-US",
	formatDistance,
	formatLong,
	formatRelative,
	localize,
	match: {
		ordinalNumber: buildMatchPatternFn({
			matchPattern: /^(\d+)(th|st|nd|rd)?/i,
			parsePattern: /\d+/i,
			valueCallback: (value) => parseInt(value, 10)
		}),
		era: buildMatchFn({
			matchPatterns: {
				narrow: /^(b|a)/i,
				abbreviated: /^(b\.?\s?c\.?|b\.?\s?c\.?\s?e\.?|a\.?\s?d\.?|c\.?\s?e\.?)/i,
				wide: /^(before christ|before common era|anno domini|common era)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: [/^b/i, /^(a|c)/i] },
			defaultParseWidth: "any"
		}),
		quarter: buildMatchFn({
			matchPatterns: {
				narrow: /^[1234]/i,
				abbreviated: /^q[1234]/i,
				wide: /^[1234](th|st|nd|rd)? quarter/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: [
				/1/i,
				/2/i,
				/3/i,
				/4/i
			] },
			defaultParseWidth: "any",
			valueCallback: (index) => index + 1
		}),
		month: buildMatchFn({
			matchPatterns: {
				narrow: /^[jfmasond]/i,
				abbreviated: /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i,
				wide: /^(january|february|march|april|may|june|july|august|september|october|november|december)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^j/i,
					/^f/i,
					/^m/i,
					/^a/i,
					/^m/i,
					/^j/i,
					/^j/i,
					/^a/i,
					/^s/i,
					/^o/i,
					/^n/i,
					/^d/i
				],
				any: [
					/^ja/i,
					/^f/i,
					/^mar/i,
					/^ap/i,
					/^may/i,
					/^jun/i,
					/^jul/i,
					/^au/i,
					/^s/i,
					/^o/i,
					/^n/i,
					/^d/i
				]
			},
			defaultParseWidth: "any"
		}),
		day: buildMatchFn({
			matchPatterns: {
				narrow: /^[smtwf]/i,
				short: /^(su|mo|tu|we|th|fr|sa)/i,
				abbreviated: /^(sun|mon|tue|wed|thu|fri|sat)/i,
				wide: /^(sunday|monday|tuesday|wednesday|thursday|friday|saturday)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^s/i,
					/^m/i,
					/^t/i,
					/^w/i,
					/^t/i,
					/^f/i,
					/^s/i
				],
				any: [
					/^su/i,
					/^m/i,
					/^tu/i,
					/^w/i,
					/^th/i,
					/^f/i,
					/^sa/i
				]
			},
			defaultParseWidth: "any"
		}),
		dayPeriod: buildMatchFn({
			matchPatterns: {
				narrow: /^(a|p|mi|n|(in the|at) (morning|afternoon|evening|night))/i,
				any: /^([ap]\.?\s?m\.?|midnight|noon|(in the|at) (morning|afternoon|evening|night))/i
			},
			defaultMatchWidth: "any",
			parsePatterns: { any: {
				am: /^a/i,
				pm: /^p/i,
				midnight: /^mi/i,
				noon: /^no/i,
				morning: /morning/i,
				afternoon: /afternoon/i,
				evening: /evening/i,
				night: /night/i
			} },
			defaultParseWidth: "any"
		})
	},
	options: {
		weekStartsOn: 0,
		firstWeekContainsDate: 1
	}
};
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/_lib/defaultOptions.js
var defaultOptions = {};
function getDefaultOptions$1() {
	return defaultOptions;
}
-(Math.pow(10, 8) * 24 * 60 * 60 * 1e3);
/**
* @constant
* @name millisecondsInWeek
* @summary Milliseconds in 1 week.
*/
var millisecondsInWeek = 6048e5;
/**
* @constant
* @name millisecondsInDay
* @summary Milliseconds in 1 day.
*/
var millisecondsInDay = 864e5;
/**
* @constant
* @name constructFromSymbol
* @summary Symbol enabling Date extensions to inherit properties from the reference date.
*
* The symbol is used to enable the `constructFrom` function to construct a date
* using a reference date and a value. It allows to transfer extra properties
* from the reference date to the new date. It's useful for extensions like
* [`TZDate`](https://github.com/date-fns/tz) that accept a time zone as
* a constructor argument.
*/
var constructFromSymbol = Symbol.for("constructDateFrom");
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/constructFrom.js
/**
* @name constructFrom
* @category Generic Helpers
* @summary Constructs a date using the reference date and the value
*
* @description
* The function constructs a new date using the constructor from the reference
* date and the given value. It helps to build generic functions that accept
* date extensions.
*
* It defaults to `Date` if the passed reference date is a number or a string.
*
* Starting from v3.7.0, it allows to construct a date using `[Symbol.for("constructDateFrom")]`
* enabling to transfer extra properties from the reference date to the new date.
* It's useful for extensions like [`TZDate`](https://github.com/date-fns/tz)
* that accept a time zone as a constructor argument.
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
*
* @param date - The reference date to take constructor from
* @param value - The value to create the date
*
* @returns Date initialized using the given date and value
*
* @example
* import { constructFrom } from "./constructFrom/date-fns";
*
* // A function that clones a date preserving the original type
* function cloneDate<DateType extends Date>(date: DateType): DateType {
*   return constructFrom(
*     date, // Use constructor from the given date
*     date.getTime() // Use the date value to create a new date
*   );
* }
*/
function constructFrom(date, value) {
	if (typeof date === "function") return date(value);
	if (date && typeof date === "object" && constructFromSymbol in date) return date[constructFromSymbol](value);
	if (date instanceof Date) return new date.constructor(value);
	return new Date(value);
}
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/toDate.js
/**
* @name toDate
* @category Common Helpers
* @summary Convert the given argument to an instance of Date.
*
* @description
* Convert the given argument to an instance of Date.
*
* If the argument is an instance of Date, the function returns its clone.
*
* If the argument is a number, it is treated as a timestamp.
*
* If the argument is none of the above, the function returns Invalid Date.
*
* Starting from v3.7.0, it clones a date using `[Symbol.for("constructDateFrom")]`
* enabling to transfer extra properties from the reference date to the new date.
* It's useful for extensions like [`TZDate`](https://github.com/date-fns/tz)
* that accept a time zone as a constructor argument.
*
* **Note**: *all* Date arguments passed to any *date-fns* function is processed by `toDate`.
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param argument - The value to convert
*
* @returns The parsed date in the local time zone
*
* @example
* // Clone the date:
* const result = toDate(new Date(2014, 1, 11, 11, 30, 30))
* //=> Tue Feb 11 2014 11:30:30
*
* @example
* // Convert the timestamp to date:
* const result = toDate(1392098430000)
* //=> Tue Feb 11 2014 11:30:30
*/
function toDate$1(argument, context) {
	return constructFrom(context || argument, argument);
}
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/_lib/getTimezoneOffsetInMilliseconds.js
/**
* Google Chrome as of 67.0.3396.87 introduced timezones with offset that includes seconds.
* They usually appear for dates that denote time before the timezones were introduced
* (e.g. for 'Europe/Prague' timezone the offset is GMT+00:57:44 before 1 October 1891
* and GMT+01:00:00 after that date)
*
* Date#getTimezoneOffset returns the offset in minutes and would return 57 for the example above,
* which would lead to incorrect calculations.
*
* This function returns the timezone offset in milliseconds that takes seconds in account.
*/
function getTimezoneOffsetInMilliseconds$1(date) {
	const _date = toDate$1(date);
	const utcDate = new Date(Date.UTC(_date.getFullYear(), _date.getMonth(), _date.getDate(), _date.getHours(), _date.getMinutes(), _date.getSeconds(), _date.getMilliseconds()));
	utcDate.setUTCFullYear(_date.getFullYear());
	return +date - +utcDate;
}
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/_lib/normalizeDates.js
function normalizeDates(context, ...dates) {
	const normalize = constructFrom.bind(null, context || dates.find((date) => typeof date === "object"));
	return dates.map(normalize);
}
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/startOfDay.js
/**
* The {@link startOfDay} function options.
*/
/**
* @name startOfDay
* @category Day Helpers
* @summary Return the start of a day for the given date.
*
* @description
* Return the start of a day for the given date.
* The result will be in the local timezone.
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param date - The original date
* @param options - The options
*
* @returns The start of a day
*
* @example
* // The start of a day for 2 September 2014 11:55:00:
* const result = startOfDay(new Date(2014, 8, 2, 11, 55, 0))
* //=> Tue Sep 02 2014 00:00:00
*/
function startOfDay(date, options) {
	const _date = toDate$1(date, options?.in);
	_date.setHours(0, 0, 0, 0);
	return _date;
}
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/differenceInCalendarDays.js
/**
* The {@link differenceInCalendarDays} function options.
*/
/**
* @name differenceInCalendarDays
* @category Day Helpers
* @summary Get the number of calendar days between the given dates.
*
* @description
* Get the number of calendar days between the given dates. This means that the times are removed
* from the dates and then the difference in days is calculated.
*
* @param laterDate - The later date
* @param earlierDate - The earlier date
* @param options - The options object
*
* @returns The number of calendar days
*
* @example
* // How many calendar days are between
* // 2 July 2011 23:00:00 and 2 July 2012 00:00:00?
* const result = differenceInCalendarDays(
*   new Date(2012, 6, 2, 0, 0),
*   new Date(2011, 6, 2, 23, 0)
* )
* //=> 366
* // How many calendar days are between
* // 2 July 2011 23:59:00 and 3 July 2011 00:01:00?
* const result = differenceInCalendarDays(
*   new Date(2011, 6, 3, 0, 1),
*   new Date(2011, 6, 2, 23, 59)
* )
* //=> 1
*/
function differenceInCalendarDays(laterDate, earlierDate, options) {
	const [laterDate_, earlierDate_] = normalizeDates(options?.in, laterDate, earlierDate);
	const laterStartOfDay = startOfDay(laterDate_);
	const earlierStartOfDay = startOfDay(earlierDate_);
	const laterTimestamp = +laterStartOfDay - getTimezoneOffsetInMilliseconds$1(laterStartOfDay);
	const earlierTimestamp = +earlierStartOfDay - getTimezoneOffsetInMilliseconds$1(earlierStartOfDay);
	return Math.round((laterTimestamp - earlierTimestamp) / millisecondsInDay);
}
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/startOfYear.js
/**
* The {@link startOfYear} function options.
*/
/**
* @name startOfYear
* @category Year Helpers
* @summary Return the start of a year for the given date.
*
* @description
* Return the start of a year for the given date.
* The result will be in the local timezone.
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param date - The original date
* @param options - The options
*
* @returns The start of a year
*
* @example
* // The start of a year for 2 September 2014 11:55:00:
* const result = startOfYear(new Date(2014, 8, 2, 11, 55, 00))
* //=> Wed Jan 01 2014 00:00:00
*/
function startOfYear(date, options) {
	const date_ = toDate$1(date, options?.in);
	date_.setFullYear(date_.getFullYear(), 0, 1);
	date_.setHours(0, 0, 0, 0);
	return date_;
}
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/getDayOfYear.js
/**
* The {@link getDayOfYear} function options.
*/
/**
* @name getDayOfYear
* @category Day Helpers
* @summary Get the day of the year of the given date.
*
* @description
* Get the day of the year of the given date.
*
* @param date - The given date
* @param options - The options
*
* @returns The day of year
*
* @example
* // Which day of the year is 2 July 2014?
* const result = getDayOfYear(new Date(2014, 6, 2))
* //=> 183
*/
function getDayOfYear(date, options) {
	const _date = toDate$1(date, options?.in);
	return differenceInCalendarDays(_date, startOfYear(_date)) + 1;
}
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/startOfWeek.js
/**
* The {@link startOfWeek} function options.
*/
/**
* @name startOfWeek
* @category Week Helpers
* @summary Return the start of a week for the given date.
*
* @description
* Return the start of a week for the given date.
* The result will be in the local timezone.
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param date - The original date
* @param options - An object with options
*
* @returns The start of a week
*
* @example
* // The start of a week for 2 September 2014 11:55:00:
* const result = startOfWeek(new Date(2014, 8, 2, 11, 55, 0))
* //=> Sun Aug 31 2014 00:00:00
*
* @example
* // If the week starts on Monday, the start of the week for 2 September 2014 11:55:00:
* const result = startOfWeek(new Date(2014, 8, 2, 11, 55, 0), { weekStartsOn: 1 })
* //=> Mon Sep 01 2014 00:00:00
*/
function startOfWeek(date, options) {
	const defaultOptions = getDefaultOptions$1();
	const weekStartsOn = options?.weekStartsOn ?? options?.locale?.options?.weekStartsOn ?? defaultOptions.weekStartsOn ?? defaultOptions.locale?.options?.weekStartsOn ?? 0;
	const _date = toDate$1(date, options?.in);
	const day = _date.getDay();
	const diff = (day < weekStartsOn ? 7 : 0) + day - weekStartsOn;
	_date.setDate(_date.getDate() - diff);
	_date.setHours(0, 0, 0, 0);
	return _date;
}
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/startOfISOWeek.js
/**
* The {@link startOfISOWeek} function options.
*/
/**
* @name startOfISOWeek
* @category ISO Week Helpers
* @summary Return the start of an ISO week for the given date.
*
* @description
* Return the start of an ISO week for the given date.
* The result will be in the local timezone.
*
* ISO week-numbering year: http://en.wikipedia.org/wiki/ISO_week_date
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param date - The original date
* @param options - An object with options
*
* @returns The start of an ISO week
*
* @example
* // The start of an ISO week for 2 September 2014 11:55:00:
* const result = startOfISOWeek(new Date(2014, 8, 2, 11, 55, 0))
* //=> Mon Sep 01 2014 00:00:00
*/
function startOfISOWeek(date, options) {
	return startOfWeek(date, {
		...options,
		weekStartsOn: 1
	});
}
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/getISOWeekYear.js
/**
* The {@link getISOWeekYear} function options.
*/
/**
* @name getISOWeekYear
* @category ISO Week-Numbering Year Helpers
* @summary Get the ISO week-numbering year of the given date.
*
* @description
* Get the ISO week-numbering year of the given date,
* which always starts 3 days before the year's first Thursday.
*
* ISO week-numbering year: http://en.wikipedia.org/wiki/ISO_week_date
*
* @param date - The given date
*
* @returns The ISO week-numbering year
*
* @example
* // Which ISO-week numbering year is 2 January 2005?
* const result = getISOWeekYear(new Date(2005, 0, 2))
* //=> 2004
*/
function getISOWeekYear(date, options) {
	const _date = toDate$1(date, options?.in);
	const year = _date.getFullYear();
	const fourthOfJanuaryOfNextYear = constructFrom(_date, 0);
	fourthOfJanuaryOfNextYear.setFullYear(year + 1, 0, 4);
	fourthOfJanuaryOfNextYear.setHours(0, 0, 0, 0);
	const startOfNextYear = startOfISOWeek(fourthOfJanuaryOfNextYear);
	const fourthOfJanuaryOfThisYear = constructFrom(_date, 0);
	fourthOfJanuaryOfThisYear.setFullYear(year, 0, 4);
	fourthOfJanuaryOfThisYear.setHours(0, 0, 0, 0);
	const startOfThisYear = startOfISOWeek(fourthOfJanuaryOfThisYear);
	if (_date.getTime() >= startOfNextYear.getTime()) return year + 1;
	else if (_date.getTime() >= startOfThisYear.getTime()) return year;
	else return year - 1;
}
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/startOfISOWeekYear.js
/**
* The {@link startOfISOWeekYear} function options.
*/
/**
* @name startOfISOWeekYear
* @category ISO Week-Numbering Year Helpers
* @summary Return the start of an ISO week-numbering year for the given date.
*
* @description
* Return the start of an ISO week-numbering year,
* which always starts 3 days before the year's first Thursday.
* The result will be in the local timezone.
*
* ISO week-numbering year: http://en.wikipedia.org/wiki/ISO_week_date
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param date - The original date
* @param options - An object with options
*
* @returns The start of an ISO week-numbering year
*
* @example
* // The start of an ISO week-numbering year for 2 July 2005:
* const result = startOfISOWeekYear(new Date(2005, 6, 2))
* //=> Mon Jan 03 2005 00:00:00
*/
function startOfISOWeekYear(date, options) {
	const year = getISOWeekYear(date, options);
	const fourthOfJanuary = constructFrom(options?.in || date, 0);
	fourthOfJanuary.setFullYear(year, 0, 4);
	fourthOfJanuary.setHours(0, 0, 0, 0);
	return startOfISOWeek(fourthOfJanuary);
}
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/getISOWeek.js
/**
* The {@link getISOWeek} function options.
*/
/**
* @name getISOWeek
* @category ISO Week Helpers
* @summary Get the ISO week of the given date.
*
* @description
* Get the ISO week of the given date.
*
* ISO week-numbering year: http://en.wikipedia.org/wiki/ISO_week_date
*
* @param date - The given date
* @param options - The options
*
* @returns The ISO week
*
* @example
* // Which week of the ISO-week numbering year is 2 January 2005?
* const result = getISOWeek(new Date(2005, 0, 2))
* //=> 53
*/
function getISOWeek(date, options) {
	const _date = toDate$1(date, options?.in);
	const diff = +startOfISOWeek(_date) - +startOfISOWeekYear(_date);
	return Math.round(diff / millisecondsInWeek) + 1;
}
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/getWeekYear.js
/**
* The {@link getWeekYear} function options.
*/
/**
* @name getWeekYear
* @category Week-Numbering Year Helpers
* @summary Get the local week-numbering year of the given date.
*
* @description
* Get the local week-numbering year of the given date.
* The exact calculation depends on the values of
* `options.weekStartsOn` (which is the index of the first day of the week)
* and `options.firstWeekContainsDate` (which is the day of January, which is always in
* the first week of the week-numbering year)
*
* Week numbering: https://en.wikipedia.org/wiki/Week#The_ISO_week_date_system
*
* @param date - The given date
* @param options - An object with options.
*
* @returns The local week-numbering year
*
* @example
* // Which week numbering year is 26 December 2004 with the default settings?
* const result = getWeekYear(new Date(2004, 11, 26))
* //=> 2005
*
* @example
* // Which week numbering year is 26 December 2004 if week starts on Saturday?
* const result = getWeekYear(new Date(2004, 11, 26), { weekStartsOn: 6 })
* //=> 2004
*
* @example
* // Which week numbering year is 26 December 2004 if the first week contains 4 January?
* const result = getWeekYear(new Date(2004, 11, 26), { firstWeekContainsDate: 4 })
* //=> 2004
*/
function getWeekYear(date, options) {
	const _date = toDate$1(date, options?.in);
	const year = _date.getFullYear();
	const defaultOptions = getDefaultOptions$1();
	const firstWeekContainsDate = options?.firstWeekContainsDate ?? options?.locale?.options?.firstWeekContainsDate ?? defaultOptions.firstWeekContainsDate ?? defaultOptions.locale?.options?.firstWeekContainsDate ?? 1;
	const firstWeekOfNextYear = constructFrom(options?.in || date, 0);
	firstWeekOfNextYear.setFullYear(year + 1, 0, firstWeekContainsDate);
	firstWeekOfNextYear.setHours(0, 0, 0, 0);
	const startOfNextYear = startOfWeek(firstWeekOfNextYear, options);
	const firstWeekOfThisYear = constructFrom(options?.in || date, 0);
	firstWeekOfThisYear.setFullYear(year, 0, firstWeekContainsDate);
	firstWeekOfThisYear.setHours(0, 0, 0, 0);
	const startOfThisYear = startOfWeek(firstWeekOfThisYear, options);
	if (+_date >= +startOfNextYear) return year + 1;
	else if (+_date >= +startOfThisYear) return year;
	else return year - 1;
}
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/startOfWeekYear.js
/**
* The {@link startOfWeekYear} function options.
*/
/**
* @name startOfWeekYear
* @category Week-Numbering Year Helpers
* @summary Return the start of a local week-numbering year for the given date.
*
* @description
* Return the start of a local week-numbering year.
* The exact calculation depends on the values of
* `options.weekStartsOn` (which is the index of the first day of the week)
* and `options.firstWeekContainsDate` (which is the day of January, which is always in
* the first week of the week-numbering year)
*
* Week numbering: https://en.wikipedia.org/wiki/Week#The_ISO_week_date_system
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type.
*
* @param date - The original date
* @param options - An object with options
*
* @returns The start of a week-numbering year
*
* @example
* // The start of an a week-numbering year for 2 July 2005 with default settings:
* const result = startOfWeekYear(new Date(2005, 6, 2))
* //=> Sun Dec 26 2004 00:00:00
*
* @example
* // The start of a week-numbering year for 2 July 2005
* // if Monday is the first day of week
* // and 4 January is always in the first week of the year:
* const result = startOfWeekYear(new Date(2005, 6, 2), {
*   weekStartsOn: 1,
*   firstWeekContainsDate: 4
* })
* //=> Mon Jan 03 2005 00:00:00
*/
function startOfWeekYear(date, options) {
	const defaultOptions = getDefaultOptions$1();
	const firstWeekContainsDate = options?.firstWeekContainsDate ?? options?.locale?.options?.firstWeekContainsDate ?? defaultOptions.firstWeekContainsDate ?? defaultOptions.locale?.options?.firstWeekContainsDate ?? 1;
	const year = getWeekYear(date, options);
	const firstWeek = constructFrom(options?.in || date, 0);
	firstWeek.setFullYear(year, 0, firstWeekContainsDate);
	firstWeek.setHours(0, 0, 0, 0);
	return startOfWeek(firstWeek, options);
}
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/getWeek.js
/**
* The {@link getWeek} function options.
*/
/**
* @name getWeek
* @category Week Helpers
* @summary Get the local week index of the given date.
*
* @description
* Get the local week index of the given date.
* The exact calculation depends on the values of
* `options.weekStartsOn` (which is the index of the first day of the week)
* and `options.firstWeekContainsDate` (which is the day of January, which is always in
* the first week of the week-numbering year)
*
* Week numbering: https://en.wikipedia.org/wiki/Week#The_ISO_week_date_system
*
* @param date - The given date
* @param options - An object with options
*
* @returns The week
*
* @example
* // Which week of the local week numbering year is 2 January 2005 with default options?
* const result = getWeek(new Date(2005, 0, 2))
* //=> 2
*
* @example
* // Which week of the local week numbering year is 2 January 2005,
* // if Monday is the first day of the week,
* // and the first week of the year always contains 4 January?
* const result = getWeek(new Date(2005, 0, 2), {
*   weekStartsOn: 1,
*   firstWeekContainsDate: 4
* })
* //=> 53
*/
function getWeek(date, options) {
	const _date = toDate$1(date, options?.in);
	const diff = +startOfWeek(_date, options) - +startOfWeekYear(_date, options);
	return Math.round(diff / millisecondsInWeek) + 1;
}
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/_lib/addLeadingZeros.js
function addLeadingZeros$1(number, targetLength) {
	return (number < 0 ? "-" : "") + Math.abs(number).toString().padStart(targetLength, "0");
}
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/_lib/format/lightFormatters.js
var lightFormatters = {
	y(date, token) {
		const signedYear = date.getFullYear();
		const year = signedYear > 0 ? signedYear : 1 - signedYear;
		return addLeadingZeros$1(token === "yy" ? year % 100 : year, token.length);
	},
	M(date, token) {
		const month = date.getMonth();
		return token === "M" ? String(month + 1) : addLeadingZeros$1(month + 1, 2);
	},
	d(date, token) {
		return addLeadingZeros$1(date.getDate(), token.length);
	},
	a(date, token) {
		const dayPeriodEnumValue = date.getHours() / 12 >= 1 ? "pm" : "am";
		switch (token) {
			case "a":
			case "aa": return dayPeriodEnumValue.toUpperCase();
			case "aaa": return dayPeriodEnumValue;
			case "aaaaa": return dayPeriodEnumValue[0];
			default: return dayPeriodEnumValue === "am" ? "a.m." : "p.m.";
		}
	},
	h(date, token) {
		return addLeadingZeros$1(date.getHours() % 12 || 12, token.length);
	},
	H(date, token) {
		return addLeadingZeros$1(date.getHours(), token.length);
	},
	m(date, token) {
		return addLeadingZeros$1(date.getMinutes(), token.length);
	},
	s(date, token) {
		return addLeadingZeros$1(date.getSeconds(), token.length);
	},
	S(date, token) {
		const numberOfDigits = token.length;
		const milliseconds = date.getMilliseconds();
		return addLeadingZeros$1(Math.trunc(milliseconds * Math.pow(10, numberOfDigits - 3)), token.length);
	}
};
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/_lib/format/formatters.js
var dayPeriodEnum = {
	am: "am",
	pm: "pm",
	midnight: "midnight",
	noon: "noon",
	morning: "morning",
	afternoon: "afternoon",
	evening: "evening",
	night: "night"
};
var formatters$1 = {
	G: function(date, token, localize) {
		const era = date.getFullYear() > 0 ? 1 : 0;
		switch (token) {
			case "G":
			case "GG":
			case "GGG": return localize.era(era, { width: "abbreviated" });
			case "GGGGG": return localize.era(era, { width: "narrow" });
			default: return localize.era(era, { width: "wide" });
		}
	},
	y: function(date, token, localize) {
		if (token === "yo") {
			const signedYear = date.getFullYear();
			const year = signedYear > 0 ? signedYear : 1 - signedYear;
			return localize.ordinalNumber(year, { unit: "year" });
		}
		return lightFormatters.y(date, token);
	},
	Y: function(date, token, localize, options) {
		const signedWeekYear = getWeekYear(date, options);
		const weekYear = signedWeekYear > 0 ? signedWeekYear : 1 - signedWeekYear;
		if (token === "YY") return addLeadingZeros$1(weekYear % 100, 2);
		if (token === "Yo") return localize.ordinalNumber(weekYear, { unit: "year" });
		return addLeadingZeros$1(weekYear, token.length);
	},
	R: function(date, token) {
		return addLeadingZeros$1(getISOWeekYear(date), token.length);
	},
	u: function(date, token) {
		return addLeadingZeros$1(date.getFullYear(), token.length);
	},
	Q: function(date, token, localize) {
		const quarter = Math.ceil((date.getMonth() + 1) / 3);
		switch (token) {
			case "Q": return String(quarter);
			case "QQ": return addLeadingZeros$1(quarter, 2);
			case "Qo": return localize.ordinalNumber(quarter, { unit: "quarter" });
			case "QQQ": return localize.quarter(quarter, {
				width: "abbreviated",
				context: "formatting"
			});
			case "QQQQQ": return localize.quarter(quarter, {
				width: "narrow",
				context: "formatting"
			});
			default: return localize.quarter(quarter, {
				width: "wide",
				context: "formatting"
			});
		}
	},
	q: function(date, token, localize) {
		const quarter = Math.ceil((date.getMonth() + 1) / 3);
		switch (token) {
			case "q": return String(quarter);
			case "qq": return addLeadingZeros$1(quarter, 2);
			case "qo": return localize.ordinalNumber(quarter, { unit: "quarter" });
			case "qqq": return localize.quarter(quarter, {
				width: "abbreviated",
				context: "standalone"
			});
			case "qqqqq": return localize.quarter(quarter, {
				width: "narrow",
				context: "standalone"
			});
			default: return localize.quarter(quarter, {
				width: "wide",
				context: "standalone"
			});
		}
	},
	M: function(date, token, localize) {
		const month = date.getMonth();
		switch (token) {
			case "M":
			case "MM": return lightFormatters.M(date, token);
			case "Mo": return localize.ordinalNumber(month + 1, { unit: "month" });
			case "MMM": return localize.month(month, {
				width: "abbreviated",
				context: "formatting"
			});
			case "MMMMM": return localize.month(month, {
				width: "narrow",
				context: "formatting"
			});
			default: return localize.month(month, {
				width: "wide",
				context: "formatting"
			});
		}
	},
	L: function(date, token, localize) {
		const month = date.getMonth();
		switch (token) {
			case "L": return String(month + 1);
			case "LL": return addLeadingZeros$1(month + 1, 2);
			case "Lo": return localize.ordinalNumber(month + 1, { unit: "month" });
			case "LLL": return localize.month(month, {
				width: "abbreviated",
				context: "standalone"
			});
			case "LLLLL": return localize.month(month, {
				width: "narrow",
				context: "standalone"
			});
			default: return localize.month(month, {
				width: "wide",
				context: "standalone"
			});
		}
	},
	w: function(date, token, localize, options) {
		const week = getWeek(date, options);
		if (token === "wo") return localize.ordinalNumber(week, { unit: "week" });
		return addLeadingZeros$1(week, token.length);
	},
	I: function(date, token, localize) {
		const isoWeek = getISOWeek(date);
		if (token === "Io") return localize.ordinalNumber(isoWeek, { unit: "week" });
		return addLeadingZeros$1(isoWeek, token.length);
	},
	d: function(date, token, localize) {
		if (token === "do") return localize.ordinalNumber(date.getDate(), { unit: "date" });
		return lightFormatters.d(date, token);
	},
	D: function(date, token, localize) {
		const dayOfYear = getDayOfYear(date);
		if (token === "Do") return localize.ordinalNumber(dayOfYear, { unit: "dayOfYear" });
		return addLeadingZeros$1(dayOfYear, token.length);
	},
	E: function(date, token, localize) {
		const dayOfWeek = date.getDay();
		switch (token) {
			case "E":
			case "EE":
			case "EEE": return localize.day(dayOfWeek, {
				width: "abbreviated",
				context: "formatting"
			});
			case "EEEEE": return localize.day(dayOfWeek, {
				width: "narrow",
				context: "formatting"
			});
			case "EEEEEE": return localize.day(dayOfWeek, {
				width: "short",
				context: "formatting"
			});
			default: return localize.day(dayOfWeek, {
				width: "wide",
				context: "formatting"
			});
		}
	},
	e: function(date, token, localize, options) {
		const dayOfWeek = date.getDay();
		const localDayOfWeek = (dayOfWeek - options.weekStartsOn + 8) % 7 || 7;
		switch (token) {
			case "e": return String(localDayOfWeek);
			case "ee": return addLeadingZeros$1(localDayOfWeek, 2);
			case "eo": return localize.ordinalNumber(localDayOfWeek, { unit: "day" });
			case "eee": return localize.day(dayOfWeek, {
				width: "abbreviated",
				context: "formatting"
			});
			case "eeeee": return localize.day(dayOfWeek, {
				width: "narrow",
				context: "formatting"
			});
			case "eeeeee": return localize.day(dayOfWeek, {
				width: "short",
				context: "formatting"
			});
			default: return localize.day(dayOfWeek, {
				width: "wide",
				context: "formatting"
			});
		}
	},
	c: function(date, token, localize, options) {
		const dayOfWeek = date.getDay();
		const localDayOfWeek = (dayOfWeek - options.weekStartsOn + 8) % 7 || 7;
		switch (token) {
			case "c": return String(localDayOfWeek);
			case "cc": return addLeadingZeros$1(localDayOfWeek, token.length);
			case "co": return localize.ordinalNumber(localDayOfWeek, { unit: "day" });
			case "ccc": return localize.day(dayOfWeek, {
				width: "abbreviated",
				context: "standalone"
			});
			case "ccccc": return localize.day(dayOfWeek, {
				width: "narrow",
				context: "standalone"
			});
			case "cccccc": return localize.day(dayOfWeek, {
				width: "short",
				context: "standalone"
			});
			default: return localize.day(dayOfWeek, {
				width: "wide",
				context: "standalone"
			});
		}
	},
	i: function(date, token, localize) {
		const dayOfWeek = date.getDay();
		const isoDayOfWeek = dayOfWeek === 0 ? 7 : dayOfWeek;
		switch (token) {
			case "i": return String(isoDayOfWeek);
			case "ii": return addLeadingZeros$1(isoDayOfWeek, token.length);
			case "io": return localize.ordinalNumber(isoDayOfWeek, { unit: "day" });
			case "iii": return localize.day(dayOfWeek, {
				width: "abbreviated",
				context: "formatting"
			});
			case "iiiii": return localize.day(dayOfWeek, {
				width: "narrow",
				context: "formatting"
			});
			case "iiiiii": return localize.day(dayOfWeek, {
				width: "short",
				context: "formatting"
			});
			default: return localize.day(dayOfWeek, {
				width: "wide",
				context: "formatting"
			});
		}
	},
	a: function(date, token, localize) {
		const dayPeriodEnumValue = date.getHours() / 12 >= 1 ? "pm" : "am";
		switch (token) {
			case "a":
			case "aa": return localize.dayPeriod(dayPeriodEnumValue, {
				width: "abbreviated",
				context: "formatting"
			});
			case "aaa": return localize.dayPeriod(dayPeriodEnumValue, {
				width: "abbreviated",
				context: "formatting"
			}).toLowerCase();
			case "aaaaa": return localize.dayPeriod(dayPeriodEnumValue, {
				width: "narrow",
				context: "formatting"
			});
			default: return localize.dayPeriod(dayPeriodEnumValue, {
				width: "wide",
				context: "formatting"
			});
		}
	},
	b: function(date, token, localize) {
		const hours = date.getHours();
		let dayPeriodEnumValue;
		if (hours === 12) dayPeriodEnumValue = dayPeriodEnum.noon;
		else if (hours === 0) dayPeriodEnumValue = dayPeriodEnum.midnight;
		else dayPeriodEnumValue = hours / 12 >= 1 ? "pm" : "am";
		switch (token) {
			case "b":
			case "bb": return localize.dayPeriod(dayPeriodEnumValue, {
				width: "abbreviated",
				context: "formatting"
			});
			case "bbb": return localize.dayPeriod(dayPeriodEnumValue, {
				width: "abbreviated",
				context: "formatting"
			}).toLowerCase();
			case "bbbbb": return localize.dayPeriod(dayPeriodEnumValue, {
				width: "narrow",
				context: "formatting"
			});
			default: return localize.dayPeriod(dayPeriodEnumValue, {
				width: "wide",
				context: "formatting"
			});
		}
	},
	B: function(date, token, localize) {
		const hours = date.getHours();
		let dayPeriodEnumValue;
		if (hours >= 17) dayPeriodEnumValue = dayPeriodEnum.evening;
		else if (hours >= 12) dayPeriodEnumValue = dayPeriodEnum.afternoon;
		else if (hours >= 4) dayPeriodEnumValue = dayPeriodEnum.morning;
		else dayPeriodEnumValue = dayPeriodEnum.night;
		switch (token) {
			case "B":
			case "BB":
			case "BBB": return localize.dayPeriod(dayPeriodEnumValue, {
				width: "abbreviated",
				context: "formatting"
			});
			case "BBBBB": return localize.dayPeriod(dayPeriodEnumValue, {
				width: "narrow",
				context: "formatting"
			});
			default: return localize.dayPeriod(dayPeriodEnumValue, {
				width: "wide",
				context: "formatting"
			});
		}
	},
	h: function(date, token, localize) {
		if (token === "ho") {
			let hours = date.getHours() % 12;
			if (hours === 0) hours = 12;
			return localize.ordinalNumber(hours, { unit: "hour" });
		}
		return lightFormatters.h(date, token);
	},
	H: function(date, token, localize) {
		if (token === "Ho") return localize.ordinalNumber(date.getHours(), { unit: "hour" });
		return lightFormatters.H(date, token);
	},
	K: function(date, token, localize) {
		const hours = date.getHours() % 12;
		if (token === "Ko") return localize.ordinalNumber(hours, { unit: "hour" });
		return addLeadingZeros$1(hours, token.length);
	},
	k: function(date, token, localize) {
		let hours = date.getHours();
		if (hours === 0) hours = 24;
		if (token === "ko") return localize.ordinalNumber(hours, { unit: "hour" });
		return addLeadingZeros$1(hours, token.length);
	},
	m: function(date, token, localize) {
		if (token === "mo") return localize.ordinalNumber(date.getMinutes(), { unit: "minute" });
		return lightFormatters.m(date, token);
	},
	s: function(date, token, localize) {
		if (token === "so") return localize.ordinalNumber(date.getSeconds(), { unit: "second" });
		return lightFormatters.s(date, token);
	},
	S: function(date, token) {
		return lightFormatters.S(date, token);
	},
	X: function(date, token, _localize) {
		const timezoneOffset = date.getTimezoneOffset();
		if (timezoneOffset === 0) return "Z";
		switch (token) {
			case "X": return formatTimezoneWithOptionalMinutes$1(timezoneOffset);
			case "XXXX":
			case "XX": return formatTimezone$1(timezoneOffset);
			default: return formatTimezone$1(timezoneOffset, ":");
		}
	},
	x: function(date, token, _localize) {
		const timezoneOffset = date.getTimezoneOffset();
		switch (token) {
			case "x": return formatTimezoneWithOptionalMinutes$1(timezoneOffset);
			case "xxxx":
			case "xx": return formatTimezone$1(timezoneOffset);
			default: return formatTimezone$1(timezoneOffset, ":");
		}
	},
	O: function(date, token, _localize) {
		const timezoneOffset = date.getTimezoneOffset();
		switch (token) {
			case "O":
			case "OO":
			case "OOO": return "GMT" + formatTimezoneShort$1(timezoneOffset, ":");
			default: return "GMT" + formatTimezone$1(timezoneOffset, ":");
		}
	},
	z: function(date, token, _localize) {
		const timezoneOffset = date.getTimezoneOffset();
		switch (token) {
			case "z":
			case "zz":
			case "zzz": return "GMT" + formatTimezoneShort$1(timezoneOffset, ":");
			default: return "GMT" + formatTimezone$1(timezoneOffset, ":");
		}
	},
	t: function(date, token, _localize) {
		return addLeadingZeros$1(Math.trunc(+date / 1e3), token.length);
	},
	T: function(date, token, _localize) {
		return addLeadingZeros$1(+date, token.length);
	}
};
function formatTimezoneShort$1(offset, delimiter = "") {
	const sign = offset > 0 ? "-" : "+";
	const absOffset = Math.abs(offset);
	const hours = Math.trunc(absOffset / 60);
	const minutes = absOffset % 60;
	if (minutes === 0) return sign + String(hours);
	return sign + String(hours) + delimiter + addLeadingZeros$1(minutes, 2);
}
function formatTimezoneWithOptionalMinutes$1(offset, delimiter) {
	if (offset % 60 === 0) return (offset > 0 ? "-" : "+") + addLeadingZeros$1(Math.abs(offset) / 60, 2);
	return formatTimezone$1(offset, delimiter);
}
function formatTimezone$1(offset, delimiter = "") {
	const sign = offset > 0 ? "-" : "+";
	const absOffset = Math.abs(offset);
	const hours = addLeadingZeros$1(Math.trunc(absOffset / 60), 2);
	const minutes = addLeadingZeros$1(absOffset % 60, 2);
	return sign + hours + delimiter + minutes;
}
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/_lib/format/longFormatters.js
var dateLongFormatter = (pattern, formatLong) => {
	switch (pattern) {
		case "P": return formatLong.date({ width: "short" });
		case "PP": return formatLong.date({ width: "medium" });
		case "PPP": return formatLong.date({ width: "long" });
		default: return formatLong.date({ width: "full" });
	}
};
var timeLongFormatter = (pattern, formatLong) => {
	switch (pattern) {
		case "p": return formatLong.time({ width: "short" });
		case "pp": return formatLong.time({ width: "medium" });
		case "ppp": return formatLong.time({ width: "long" });
		default: return formatLong.time({ width: "full" });
	}
};
var dateTimeLongFormatter = (pattern, formatLong) => {
	const matchResult = pattern.match(/(P+)(p+)?/) || [];
	const datePattern = matchResult[1];
	const timePattern = matchResult[2];
	if (!timePattern) return dateLongFormatter(pattern, formatLong);
	let dateTimeFormat;
	switch (datePattern) {
		case "P":
			dateTimeFormat = formatLong.dateTime({ width: "short" });
			break;
		case "PP":
			dateTimeFormat = formatLong.dateTime({ width: "medium" });
			break;
		case "PPP":
			dateTimeFormat = formatLong.dateTime({ width: "long" });
			break;
		default: dateTimeFormat = formatLong.dateTime({ width: "full" });
	}
	return dateTimeFormat.replace("{{date}}", dateLongFormatter(datePattern, formatLong)).replace("{{time}}", timeLongFormatter(timePattern, formatLong));
};
var longFormatters = {
	p: timeLongFormatter,
	P: dateTimeLongFormatter
};
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/_lib/protectedTokens.js
var dayOfYearTokenRE = /^D+$/;
var weekYearTokenRE = /^Y+$/;
var throwTokens = [
	"D",
	"DD",
	"YY",
	"YYYY"
];
function isProtectedDayOfYearToken(token) {
	return dayOfYearTokenRE.test(token);
}
function isProtectedWeekYearToken(token) {
	return weekYearTokenRE.test(token);
}
function warnOrThrowProtectedError(token, format, input) {
	const _message = message(token, format, input);
	console.warn(_message);
	if (throwTokens.includes(token)) throw new RangeError(_message);
}
function message(token, format, input) {
	const subject = token[0] === "Y" ? "years" : "days of the month";
	return `Use \`${token.toLowerCase()}\` instead of \`${token}\` (in \`${format}\`) for formatting ${subject} to the input \`${input}\`; see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md`;
}
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/isDate.js
/**
* @name isDate
* @category Common Helpers
* @summary Is the given value a date?
*
* @description
* Returns true if the given value is an instance of Date. The function works for dates transferred across iframes.
*
* @param value - The value to check
*
* @returns True if the given value is a date
*
* @example
* // For a valid date:
* const result = isDate(new Date())
* //=> true
*
* @example
* // For an invalid date:
* const result = isDate(new Date(NaN))
* //=> true
*
* @example
* // For some value:
* const result = isDate('2014-02-31')
* //=> false
*
* @example
* // For an object:
* const result = isDate({})
* //=> false
*/
function isDate$1(value) {
	return value instanceof Date || typeof value === "object" && Object.prototype.toString.call(value) === "[object Date]";
}
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/isValid.js
/**
* @name isValid
* @category Common Helpers
* @summary Is the given date valid?
*
* @description
* Returns false if argument is Invalid Date and true otherwise.
* Argument is converted to Date using `toDate`. See [toDate](https://date-fns.org/docs/toDate)
* Invalid Date is a Date, whose time value is NaN.
*
* Time value of Date: http://es5.github.io/#x15.9.1.1
*
* @param date - The date to check
*
* @returns The date is valid
*
* @example
* // For the valid date:
* const result = isValid(new Date(2014, 1, 31))
* //=> true
*
* @example
* // For the value, convertible into a date:
* const result = isValid(1393804800000)
* //=> true
*
* @example
* // For the invalid date:
* const result = isValid(new Date(''))
* //=> false
*/
function isValid(date) {
	return !(!isDate$1(date) && typeof date !== "number" || isNaN(+toDate$1(date)));
}
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/format.js
var formattingTokensRegExp = /[yYQqMLwIdDecihHKkms]o|(\w)\1*|''|'(''|[^'])+('|$)|./g;
var longFormattingTokensRegExp = /P+p+|P+|p+|''|'(''|[^'])+('|$)|./g;
var escapedStringRegExp = /^'([^]*?)'?$/;
var doubleQuoteRegExp = /''/g;
var unescapedLatinCharacterRegExp = /[a-zA-Z]/;
/**
* The {@link format} function options.
*/
/**
* @name format
* @alias formatDate
* @category Common Helpers
* @summary Format the date.
*
* @description
* Return the formatted date string in the given format. The result may vary by locale.
*
* > ⚠️ Please note that the `format` tokens differ from Moment.js and other libraries.
* > See: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md
*
* The characters wrapped between two single quotes characters (') are escaped.
* Two single quotes in a row, whether inside or outside a quoted sequence, represent a 'real' single quote.
* (see the last example)
*
* Format of the string is based on Unicode Technical Standard #35:
* https://www.unicode.org/reports/tr35/tr35-dates.html#Date_Field_Symbol_Table
* with a few additions (see note 7 below the table).
*
* Accepted patterns:
* | Unit                            | Pattern | Result examples                   | Notes |
* |---------------------------------|---------|-----------------------------------|-------|
* | Era                             | G..GGG  | AD, BC                            |       |
* |                                 | GGGG    | Anno Domini, Before Christ        | 2     |
* |                                 | GGGGG   | A, B                              |       |
* | Calendar year                   | y       | 44, 1, 1900, 2017                 | 5     |
* |                                 | yo      | 44th, 1st, 0th, 17th              | 5,7   |
* |                                 | yy      | 44, 01, 00, 17                    | 5     |
* |                                 | yyy     | 044, 001, 1900, 2017              | 5     |
* |                                 | yyyy    | 0044, 0001, 1900, 2017            | 5     |
* |                                 | yyyyy   | ...                               | 3,5   |
* | Local week-numbering year       | Y       | 44, 1, 1900, 2017                 | 5     |
* |                                 | Yo      | 44th, 1st, 1900th, 2017th         | 5,7   |
* |                                 | YY      | 44, 01, 00, 17                    | 5,8   |
* |                                 | YYY     | 044, 001, 1900, 2017              | 5     |
* |                                 | YYYY    | 0044, 0001, 1900, 2017            | 5,8   |
* |                                 | YYYYY   | ...                               | 3,5   |
* | ISO week-numbering year         | R       | -43, 0, 1, 1900, 2017             | 5,7   |
* |                                 | RR      | -43, 00, 01, 1900, 2017           | 5,7   |
* |                                 | RRR     | -043, 000, 001, 1900, 2017        | 5,7   |
* |                                 | RRRR    | -0043, 0000, 0001, 1900, 2017     | 5,7   |
* |                                 | RRRRR   | ...                               | 3,5,7 |
* | Extended year                   | u       | -43, 0, 1, 1900, 2017             | 5     |
* |                                 | uu      | -43, 01, 1900, 2017               | 5     |
* |                                 | uuu     | -043, 001, 1900, 2017             | 5     |
* |                                 | uuuu    | -0043, 0001, 1900, 2017           | 5     |
* |                                 | uuuuu   | ...                               | 3,5   |
* | Quarter (formatting)            | Q       | 1, 2, 3, 4                        |       |
* |                                 | Qo      | 1st, 2nd, 3rd, 4th                | 7     |
* |                                 | QQ      | 01, 02, 03, 04                    |       |
* |                                 | QQQ     | Q1, Q2, Q3, Q4                    |       |
* |                                 | QQQQ    | 1st quarter, 2nd quarter, ...     | 2     |
* |                                 | QQQQQ   | 1, 2, 3, 4                        | 4     |
* | Quarter (stand-alone)           | q       | 1, 2, 3, 4                        |       |
* |                                 | qo      | 1st, 2nd, 3rd, 4th                | 7     |
* |                                 | qq      | 01, 02, 03, 04                    |       |
* |                                 | qqq     | Q1, Q2, Q3, Q4                    |       |
* |                                 | qqqq    | 1st quarter, 2nd quarter, ...     | 2     |
* |                                 | qqqqq   | 1, 2, 3, 4                        | 4     |
* | Month (formatting)              | M       | 1, 2, ..., 12                     |       |
* |                                 | Mo      | 1st, 2nd, ..., 12th               | 7     |
* |                                 | MM      | 01, 02, ..., 12                   |       |
* |                                 | MMM     | Jan, Feb, ..., Dec                |       |
* |                                 | MMMM    | January, February, ..., December  | 2     |
* |                                 | MMMMM   | J, F, ..., D                      |       |
* | Month (stand-alone)             | L       | 1, 2, ..., 12                     |       |
* |                                 | Lo      | 1st, 2nd, ..., 12th               | 7     |
* |                                 | LL      | 01, 02, ..., 12                   |       |
* |                                 | LLL     | Jan, Feb, ..., Dec                |       |
* |                                 | LLLL    | January, February, ..., December  | 2     |
* |                                 | LLLLL   | J, F, ..., D                      |       |
* | Local week of year              | w       | 1, 2, ..., 53                     |       |
* |                                 | wo      | 1st, 2nd, ..., 53th               | 7     |
* |                                 | ww      | 01, 02, ..., 53                   |       |
* | ISO week of year                | I       | 1, 2, ..., 53                     | 7     |
* |                                 | Io      | 1st, 2nd, ..., 53th               | 7     |
* |                                 | II      | 01, 02, ..., 53                   | 7     |
* | Day of month                    | d       | 1, 2, ..., 31                     |       |
* |                                 | do      | 1st, 2nd, ..., 31st               | 7     |
* |                                 | dd      | 01, 02, ..., 31                   |       |
* | Day of year                     | D       | 1, 2, ..., 365, 366               | 9     |
* |                                 | Do      | 1st, 2nd, ..., 365th, 366th       | 7     |
* |                                 | DD      | 01, 02, ..., 365, 366             | 9     |
* |                                 | DDD     | 001, 002, ..., 365, 366           |       |
* |                                 | DDDD    | ...                               | 3     |
* | Day of week (formatting)        | E..EEE  | Mon, Tue, Wed, ..., Sun           |       |
* |                                 | EEEE    | Monday, Tuesday, ..., Sunday      | 2     |
* |                                 | EEEEE   | M, T, W, T, F, S, S               |       |
* |                                 | EEEEEE  | Mo, Tu, We, Th, Fr, Sa, Su        |       |
* | ISO day of week (formatting)    | i       | 1, 2, 3, ..., 7                   | 7     |
* |                                 | io      | 1st, 2nd, ..., 7th                | 7     |
* |                                 | ii      | 01, 02, ..., 07                   | 7     |
* |                                 | iii     | Mon, Tue, Wed, ..., Sun           | 7     |
* |                                 | iiii    | Monday, Tuesday, ..., Sunday      | 2,7   |
* |                                 | iiiii   | M, T, W, T, F, S, S               | 7     |
* |                                 | iiiiii  | Mo, Tu, We, Th, Fr, Sa, Su        | 7     |
* | Local day of week (formatting)  | e       | 2, 3, 4, ..., 1                   |       |
* |                                 | eo      | 2nd, 3rd, ..., 1st                | 7     |
* |                                 | ee      | 02, 03, ..., 01                   |       |
* |                                 | eee     | Mon, Tue, Wed, ..., Sun           |       |
* |                                 | eeee    | Monday, Tuesday, ..., Sunday      | 2     |
* |                                 | eeeee   | M, T, W, T, F, S, S               |       |
* |                                 | eeeeee  | Mo, Tu, We, Th, Fr, Sa, Su        |       |
* | Local day of week (stand-alone) | c       | 2, 3, 4, ..., 1                   |       |
* |                                 | co      | 2nd, 3rd, ..., 1st                | 7     |
* |                                 | cc      | 02, 03, ..., 01                   |       |
* |                                 | ccc     | Mon, Tue, Wed, ..., Sun           |       |
* |                                 | cccc    | Monday, Tuesday, ..., Sunday      | 2     |
* |                                 | ccccc   | M, T, W, T, F, S, S               |       |
* |                                 | cccccc  | Mo, Tu, We, Th, Fr, Sa, Su        |       |
* | AM, PM                          | a..aa   | AM, PM                            |       |
* |                                 | aaa     | am, pm                            |       |
* |                                 | aaaa    | a.m., p.m.                        | 2     |
* |                                 | aaaaa   | a, p                              |       |
* | AM, PM, noon, midnight          | b..bb   | AM, PM, noon, midnight            |       |
* |                                 | bbb     | am, pm, noon, midnight            |       |
* |                                 | bbbb    | a.m., p.m., noon, midnight        | 2     |
* |                                 | bbbbb   | a, p, n, mi                       |       |
* | Flexible day period             | B..BBB  | at night, in the morning, ...     |       |
* |                                 | BBBB    | at night, in the morning, ...     | 2     |
* |                                 | BBBBB   | at night, in the morning, ...     |       |
* | Hour [1-12]                     | h       | 1, 2, ..., 11, 12                 |       |
* |                                 | ho      | 1st, 2nd, ..., 11th, 12th         | 7     |
* |                                 | hh      | 01, 02, ..., 11, 12               |       |
* | Hour [0-23]                     | H       | 0, 1, 2, ..., 23                  |       |
* |                                 | Ho      | 0th, 1st, 2nd, ..., 23rd          | 7     |
* |                                 | HH      | 00, 01, 02, ..., 23               |       |
* | Hour [0-11]                     | K       | 1, 2, ..., 11, 0                  |       |
* |                                 | Ko      | 1st, 2nd, ..., 11th, 0th          | 7     |
* |                                 | KK      | 01, 02, ..., 11, 00               |       |
* | Hour [1-24]                     | k       | 24, 1, 2, ..., 23                 |       |
* |                                 | ko      | 24th, 1st, 2nd, ..., 23rd         | 7     |
* |                                 | kk      | 24, 01, 02, ..., 23               |       |
* | Minute                          | m       | 0, 1, ..., 59                     |       |
* |                                 | mo      | 0th, 1st, ..., 59th               | 7     |
* |                                 | mm      | 00, 01, ..., 59                   |       |
* | Second                          | s       | 0, 1, ..., 59                     |       |
* |                                 | so      | 0th, 1st, ..., 59th               | 7     |
* |                                 | ss      | 00, 01, ..., 59                   |       |
* | Fraction of second              | S       | 0, 1, ..., 9                      |       |
* |                                 | SS      | 00, 01, ..., 99                   |       |
* |                                 | SSS     | 000, 001, ..., 999                |       |
* |                                 | SSSS    | ...                               | 3     |
* | Timezone (ISO-8601 w/ Z)        | X       | -08, +0530, Z                     |       |
* |                                 | XX      | -0800, +0530, Z                   |       |
* |                                 | XXX     | -08:00, +05:30, Z                 |       |
* |                                 | XXXX    | -0800, +0530, Z, +123456          | 2     |
* |                                 | XXXXX   | -08:00, +05:30, Z, +12:34:56      |       |
* | Timezone (ISO-8601 w/o Z)       | x       | -08, +0530, +00                   |       |
* |                                 | xx      | -0800, +0530, +0000               |       |
* |                                 | xxx     | -08:00, +05:30, +00:00            | 2     |
* |                                 | xxxx    | -0800, +0530, +0000, +123456      |       |
* |                                 | xxxxx   | -08:00, +05:30, +00:00, +12:34:56 |       |
* | Timezone (GMT)                  | O...OOO | GMT-8, GMT+5:30, GMT+0            |       |
* |                                 | OOOO    | GMT-08:00, GMT+05:30, GMT+00:00   | 2     |
* | Timezone (specific non-locat.)  | z...zzz | GMT-8, GMT+5:30, GMT+0            | 6     |
* |                                 | zzzz    | GMT-08:00, GMT+05:30, GMT+00:00   | 2,6   |
* | Seconds timestamp               | t       | 512969520                         | 7     |
* |                                 | tt      | ...                               | 3,7   |
* | Milliseconds timestamp          | T       | 512969520900                      | 7     |
* |                                 | TT      | ...                               | 3,7   |
* | Long localized date             | P       | 04/29/1453                        | 7     |
* |                                 | PP      | Apr 29, 1453                      | 7     |
* |                                 | PPP     | April 29th, 1453                  | 7     |
* |                                 | PPPP    | Friday, April 29th, 1453          | 2,7   |
* | Long localized time             | p       | 12:00 AM                          | 7     |
* |                                 | pp      | 12:00:00 AM                       | 7     |
* |                                 | ppp     | 12:00:00 AM GMT+2                 | 7     |
* |                                 | pppp    | 12:00:00 AM GMT+02:00             | 2,7   |
* | Combination of date and time    | Pp      | 04/29/1453, 12:00 AM              | 7     |
* |                                 | PPpp    | Apr 29, 1453, 12:00:00 AM         | 7     |
* |                                 | PPPppp  | April 29th, 1453 at ...           | 7     |
* |                                 | PPPPpppp| Friday, April 29th, 1453 at ...   | 2,7   |
* Notes:
* 1. "Formatting" units (e.g. formatting quarter) in the default en-US locale
*    are the same as "stand-alone" units, but are different in some languages.
*    "Formatting" units are declined according to the rules of the language
*    in the context of a date. "Stand-alone" units are always nominative singular:
*
*    `format(new Date(2017, 10, 6), 'do LLLL', {locale: cs}) //=> '6. listopad'`
*
*    `format(new Date(2017, 10, 6), 'do MMMM', {locale: cs}) //=> '6. listopadu'`
*
* 2. Any sequence of the identical letters is a pattern, unless it is escaped by
*    the single quote characters (see below).
*    If the sequence is longer than listed in table (e.g. `EEEEEEEEEEE`)
*    the output will be the same as default pattern for this unit, usually
*    the longest one (in case of ISO weekdays, `EEEE`). Default patterns for units
*    are marked with "2" in the last column of the table.
*
*    `format(new Date(2017, 10, 6), 'MMM') //=> 'Nov'`
*
*    `format(new Date(2017, 10, 6), 'MMMM') //=> 'November'`
*
*    `format(new Date(2017, 10, 6), 'MMMMM') //=> 'N'`
*
*    `format(new Date(2017, 10, 6), 'MMMMMM') //=> 'November'`
*
*    `format(new Date(2017, 10, 6), 'MMMMMMM') //=> 'November'`
*
* 3. Some patterns could be unlimited length (such as `yyyyyyyy`).
*    The output will be padded with zeros to match the length of the pattern.
*
*    `format(new Date(2017, 10, 6), 'yyyyyyyy') //=> '00002017'`
*
* 4. `QQQQQ` and `qqqqq` could be not strictly numerical in some locales.
*    These tokens represent the shortest form of the quarter.
*
* 5. The main difference between `y` and `u` patterns are B.C. years:
*
*    | Year | `y` | `u` |
*    |------|-----|-----|
*    | AC 1 |   1 |   1 |
*    | BC 1 |   1 |   0 |
*    | BC 2 |   2 |  -1 |
*
*    Also `yy` always returns the last two digits of a year,
*    while `uu` pads single digit years to 2 characters and returns other years unchanged:
*
*    | Year | `yy` | `uu` |
*    |------|------|------|
*    | 1    |   01 |   01 |
*    | 14   |   14 |   14 |
*    | 376  |   76 |  376 |
*    | 1453 |   53 | 1453 |
*
*    The same difference is true for local and ISO week-numbering years (`Y` and `R`),
*    except local week-numbering years are dependent on `options.weekStartsOn`
*    and `options.firstWeekContainsDate` (compare [getISOWeekYear](https://date-fns.org/docs/getISOWeekYear)
*    and [getWeekYear](https://date-fns.org/docs/getWeekYear)).
*
* 6. Specific non-location timezones are currently unavailable in `date-fns`,
*    so right now these tokens fall back to GMT timezones.
*
* 7. These patterns are not in the Unicode Technical Standard #35:
*    - `i`: ISO day of week
*    - `I`: ISO week of year
*    - `R`: ISO week-numbering year
*    - `t`: seconds timestamp
*    - `T`: milliseconds timestamp
*    - `o`: ordinal number modifier
*    - `P`: long localized date
*    - `p`: long localized time
*
* 8. `YY` and `YYYY` tokens represent week-numbering years but they are often confused with years.
*    You should enable `options.useAdditionalWeekYearTokens` to use them. See: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md
*
* 9. `D` and `DD` tokens represent days of the year but they are often confused with days of the month.
*    You should enable `options.useAdditionalDayOfYearTokens` to use them. See: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md
*
* @param date - The original date
* @param format - The string of tokens
* @param options - An object with options
*
* @returns The formatted date string
*
* @throws `date` must not be Invalid Date
* @throws `options.locale` must contain `localize` property
* @throws `options.locale` must contain `formatLong` property
* @throws use `yyyy` instead of `YYYY` for formatting years using [format provided] to the input [input provided]; see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md
* @throws use `yy` instead of `YY` for formatting years using [format provided] to the input [input provided]; see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md
* @throws use `d` instead of `D` for formatting days of the month using [format provided] to the input [input provided]; see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md
* @throws use `dd` instead of `DD` for formatting days of the month using [format provided] to the input [input provided]; see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md
* @throws format string contains an unescaped latin alphabet character
*
* @example
* // Represent 11 February 2014 in middle-endian format:
* const result = format(new Date(2014, 1, 11), 'MM/dd/yyyy')
* //=> '02/11/2014'
*
* @example
* // Represent 2 July 2014 in Esperanto:
* import { eoLocale } from 'date-fns/locale/eo'
* const result = format(new Date(2014, 6, 2), "do 'de' MMMM yyyy", {
*   locale: eoLocale
* })
* //=> '2-a de julio 2014'
*
* @example
* // Escape string by single quote characters:
* const result = format(new Date(2014, 6, 2, 15), "h 'o''clock'")
* //=> "3 o'clock"
*/
function format$1(date, formatStr, options) {
	const defaultOptions = getDefaultOptions$1();
	const locale = options?.locale ?? defaultOptions.locale ?? enUS;
	const firstWeekContainsDate = options?.firstWeekContainsDate ?? options?.locale?.options?.firstWeekContainsDate ?? defaultOptions.firstWeekContainsDate ?? defaultOptions.locale?.options?.firstWeekContainsDate ?? 1;
	const weekStartsOn = options?.weekStartsOn ?? options?.locale?.options?.weekStartsOn ?? defaultOptions.weekStartsOn ?? defaultOptions.locale?.options?.weekStartsOn ?? 0;
	const originalDate = toDate$1(date, options?.in);
	if (!isValid(originalDate)) throw new RangeError("Invalid time value");
	let parts = formatStr.match(longFormattingTokensRegExp).map((substring) => {
		const firstCharacter = substring[0];
		if (firstCharacter === "p" || firstCharacter === "P") return (0, longFormatters[firstCharacter])(substring, locale.formatLong);
		return substring;
	}).join("").match(formattingTokensRegExp).map((substring) => {
		if (substring === "''") return {
			isToken: false,
			value: "'"
		};
		const firstCharacter = substring[0];
		if (firstCharacter === "'") return {
			isToken: false,
			value: cleanEscapedString(substring)
		};
		if (formatters$1[firstCharacter]) return {
			isToken: true,
			value: substring
		};
		if (firstCharacter.match(unescapedLatinCharacterRegExp)) throw new RangeError("Format string contains an unescaped latin alphabet character `" + firstCharacter + "`");
		return {
			isToken: false,
			value: substring
		};
	});
	if (locale.localize.preprocessor) parts = locale.localize.preprocessor(originalDate, parts);
	const formatterOptions = {
		firstWeekContainsDate,
		weekStartsOn,
		locale
	};
	return parts.map((part) => {
		if (!part.isToken) return part.value;
		const token = part.value;
		if (!options?.useAdditionalWeekYearTokens && isProtectedWeekYearToken(token) || !options?.useAdditionalDayOfYearTokens && isProtectedDayOfYearToken(token)) warnOrThrowProtectedError(token, formatStr, String(date));
		return (0, formatters$1[token[0]])(originalDate, token, locale.localize, formatterOptions);
	}).join("");
}
function cleanEscapedString(input) {
	const matched = input.match(escapedStringRegExp);
	if (!matched) return input;
	return matched[1].replace(doubleQuoteRegExp, "'");
}
// node_modules/.pnpm/date-fns@4.4.0/node_modules/date-fns/getDefaultOptions.js
/**
* @name getDefaultOptions
* @category Common Helpers
* @summary Get default options.
* @pure false
*
* @description
* Returns an object that contains defaults for
* `options.locale`, `options.weekStartsOn` and `options.firstWeekContainsDate`
* arguments for all functions.
*
* You can change these with [setDefaultOptions](https://date-fns.org/docs/setDefaultOptions).
*
* @returns The default options
*
* @example
* const result = getDefaultOptions()
* //=> {}
*
* @example
* setDefaultOptions({ weekStarsOn: 1, firstWeekContainsDate: 4 })
* const result = getDefaultOptions()
* //=> { weekStarsOn: 1, firstWeekContainsDate: 4 }
*/
function getDefaultOptions() {
	return Object.assign({}, getDefaultOptions$1());
}
// node_modules/.pnpm/date-fns-tz@3.2.0_date-fns@4.4.0/node_modules/date-fns-tz/dist/esm/_lib/tzIntlTimeZoneName/index.js
/**
* Returns the formatted time zone name of the provided `timeZone` or the current
* system time zone if omitted, accounting for DST according to the UTC value of
* the date.
*/
function tzIntlTimeZoneName(length, date, options) {
	const defaultOptions = getDefaultOptions();
	const dtf = getDTF(length, options.timeZone, options.locale ?? defaultOptions.locale);
	return "formatToParts" in dtf ? partsTimeZone(dtf, date) : hackyTimeZone(dtf, date);
}
function partsTimeZone(dtf, date) {
	const formatted = dtf.formatToParts(date);
	for (let i = formatted.length - 1; i >= 0; --i) if (formatted[i].type === "timeZoneName") return formatted[i].value;
}
function hackyTimeZone(dtf, date) {
	const formatted = dtf.format(date).replace(/\u200E/g, "");
	const tzNameMatch = / [\w-+ ]+$/.exec(formatted);
	return tzNameMatch ? tzNameMatch[0].substr(1) : "";
}
function getDTF(length, timeZone, locale) {
	return new Intl.DateTimeFormat(locale ? [locale.code, "en-US"] : void 0, {
		timeZone,
		timeZoneName: length
	});
}
// node_modules/.pnpm/date-fns-tz@3.2.0_date-fns@4.4.0/node_modules/date-fns-tz/dist/esm/_lib/tzTokenizeDate/index.js
/**
* Returns the [year, month, day, hour, minute, seconds] tokens of the provided
* `date` as it will be rendered in the `timeZone`.
*/
function tzTokenizeDate(date, timeZone) {
	const dtf = getDateTimeFormat(timeZone);
	return "formatToParts" in dtf ? partsOffset(dtf, date) : hackyOffset(dtf, date);
}
var typeToPos = {
	year: 0,
	month: 1,
	day: 2,
	hour: 3,
	minute: 4,
	second: 5
};
function partsOffset(dtf, date) {
	try {
		const formatted = dtf.formatToParts(date);
		const filled = [];
		for (let i = 0; i < formatted.length; i++) {
			const pos = typeToPos[formatted[i].type];
			if (pos !== void 0) filled[pos] = parseInt(formatted[i].value, 10);
		}
		return filled;
	} catch (error) {
		if (error instanceof RangeError) return [NaN];
		throw error;
	}
}
function hackyOffset(dtf, date) {
	const formatted = dtf.format(date);
	const parsed = /(\d+)\/(\d+)\/(\d+),? (\d+):(\d+):(\d+)/.exec(formatted);
	return [
		parseInt(parsed[3], 10),
		parseInt(parsed[1], 10),
		parseInt(parsed[2], 10),
		parseInt(parsed[4], 10),
		parseInt(parsed[5], 10),
		parseInt(parsed[6], 10)
	];
}
var dtfCache = {};
var testDateFormatted = new Intl.DateTimeFormat("en-US", {
	hourCycle: "h23",
	timeZone: "America/New_York",
	year: "numeric",
	month: "2-digit",
	day: "2-digit",
	hour: "2-digit",
	minute: "2-digit",
	second: "2-digit"
}).format(/* @__PURE__ */ new Date("2014-06-25T04:00:00.123Z"));
var hourCycleSupported = testDateFormatted === "06/25/2014, 00:00:00" || testDateFormatted === "‎06‎/‎25‎/‎2014‎ ‎00‎:‎00‎:‎00";
function getDateTimeFormat(timeZone) {
	if (!dtfCache[timeZone]) dtfCache[timeZone] = hourCycleSupported ? new Intl.DateTimeFormat("en-US", {
		hourCycle: "h23",
		timeZone,
		year: "numeric",
		month: "numeric",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit"
	}) : new Intl.DateTimeFormat("en-US", {
		hour12: false,
		timeZone,
		year: "numeric",
		month: "numeric",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit"
	});
	return dtfCache[timeZone];
}
// node_modules/.pnpm/date-fns-tz@3.2.0_date-fns@4.4.0/node_modules/date-fns-tz/dist/esm/_lib/newDateUTC/index.js
/**
* Use instead of `new Date(Date.UTC(...))` to support years below 100 which doesn't work
* otherwise due to the nature of the
* [`Date` constructor](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date#interpretation_of_two-digit_years.
*
* For `Date.UTC(...)`, use `newDateUTC(...).getTime()`.
*/
function newDateUTC(fullYear, month, day, hour, minute, second, millisecond) {
	const utcDate = /* @__PURE__ */ new Date(0);
	utcDate.setUTCFullYear(fullYear, month, day);
	utcDate.setUTCHours(hour, minute, second, millisecond);
	return utcDate;
}
// node_modules/.pnpm/date-fns-tz@3.2.0_date-fns@4.4.0/node_modules/date-fns-tz/dist/esm/_lib/tzParseTimezone/index.js
var MILLISECONDS_IN_HOUR$1 = 36e5;
var MILLISECONDS_IN_MINUTE$2 = 6e4;
var patterns$1 = {
	timezone: /([Z+-].*)$/,
	timezoneZ: /^(Z)$/,
	timezoneHH: /^([+-]\d{2})$/,
	timezoneHHMM: /^([+-])(\d{2}):?(\d{2})$/
};
function tzParseTimezone(timezoneString, date, isUtcDate) {
	if (!timezoneString) return 0;
	let token = patterns$1.timezoneZ.exec(timezoneString);
	if (token) return 0;
	let hours;
	let absoluteOffset;
	token = patterns$1.timezoneHH.exec(timezoneString);
	if (token) {
		hours = parseInt(token[1], 10);
		if (!validateTimezone(hours)) return NaN;
		return -(hours * MILLISECONDS_IN_HOUR$1);
	}
	token = patterns$1.timezoneHHMM.exec(timezoneString);
	if (token) {
		hours = parseInt(token[2], 10);
		const minutes = parseInt(token[3], 10);
		if (!validateTimezone(hours, minutes)) return NaN;
		absoluteOffset = Math.abs(hours) * MILLISECONDS_IN_HOUR$1 + minutes * MILLISECONDS_IN_MINUTE$2;
		return token[1] === "+" ? -absoluteOffset : absoluteOffset;
	}
	if (isValidTimezoneIANAString(timezoneString)) {
		date = new Date(date || Date.now());
		const offset = calcOffset(isUtcDate ? date : toUtcDate(date), timezoneString);
		return -(isUtcDate ? offset : fixOffset(date, offset, timezoneString));
	}
	return NaN;
}
function toUtcDate(date) {
	return newDateUTC(date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds());
}
function calcOffset(date, timezoneString) {
	const tokens = tzTokenizeDate(date, timezoneString);
	const asUTC = newDateUTC(tokens[0], tokens[1] - 1, tokens[2], tokens[3] % 24, tokens[4], tokens[5], 0).getTime();
	let asTS = date.getTime();
	const over = asTS % 1e3;
	asTS -= over >= 0 ? over : 1e3 + over;
	return asUTC - asTS;
}
function fixOffset(date, offset, timezoneString) {
	let utcGuess = date.getTime() - offset;
	const o2 = calcOffset(new Date(utcGuess), timezoneString);
	if (offset === o2) return offset;
	utcGuess -= o2 - offset;
	const o3 = calcOffset(new Date(utcGuess), timezoneString);
	if (o2 === o3) return o2;
	return Math.max(o2, o3);
}
function validateTimezone(hours, minutes) {
	return -23 <= hours && hours <= 23 && (minutes == null || 0 <= minutes && minutes <= 59);
}
var validIANATimezoneCache = {};
function isValidTimezoneIANAString(timeZoneString) {
	if (validIANATimezoneCache[timeZoneString]) return true;
	try {
		new Intl.DateTimeFormat(void 0, { timeZone: timeZoneString });
		validIANATimezoneCache[timeZoneString] = true;
		return true;
	} catch (error) {
		return false;
	}
}
// node_modules/.pnpm/date-fns-tz@3.2.0_date-fns@4.4.0/node_modules/date-fns-tz/dist/esm/format/formatters/index.js
var MILLISECONDS_IN_MINUTE$1 = 6e4;
var formatters = {
	X: function(date, token, options) {
		const timezoneOffset = getTimeZoneOffset(options.timeZone, date);
		if (timezoneOffset === 0) return "Z";
		switch (token) {
			case "X": return formatTimezoneWithOptionalMinutes(timezoneOffset);
			case "XXXX":
			case "XX": return formatTimezone(timezoneOffset);
			default: return formatTimezone(timezoneOffset, ":");
		}
	},
	x: function(date, token, options) {
		const timezoneOffset = getTimeZoneOffset(options.timeZone, date);
		switch (token) {
			case "x": return formatTimezoneWithOptionalMinutes(timezoneOffset);
			case "xxxx":
			case "xx": return formatTimezone(timezoneOffset);
			default: return formatTimezone(timezoneOffset, ":");
		}
	},
	O: function(date, token, options) {
		const timezoneOffset = getTimeZoneOffset(options.timeZone, date);
		switch (token) {
			case "O":
			case "OO":
			case "OOO": return "GMT" + formatTimezoneShort(timezoneOffset, ":");
			default: return "GMT" + formatTimezone(timezoneOffset, ":");
		}
	},
	z: function(date, token, options) {
		switch (token) {
			case "z":
			case "zz":
			case "zzz": return tzIntlTimeZoneName("short", date, options);
			default: return tzIntlTimeZoneName("long", date, options);
		}
	}
};
function getTimeZoneOffset(timeZone, originalDate) {
	const timeZoneOffset = timeZone ? tzParseTimezone(timeZone, originalDate, true) / MILLISECONDS_IN_MINUTE$1 : originalDate?.getTimezoneOffset() ?? 0;
	if (Number.isNaN(timeZoneOffset)) throw new RangeError("Invalid time zone specified: " + timeZone);
	return timeZoneOffset;
}
function addLeadingZeros(number, targetLength) {
	const sign = number < 0 ? "-" : "";
	let output = Math.abs(number).toString();
	while (output.length < targetLength) output = "0" + output;
	return sign + output;
}
function formatTimezone(offset, delimiter = "") {
	const sign = offset > 0 ? "-" : "+";
	const absOffset = Math.abs(offset);
	const hours = addLeadingZeros(Math.floor(absOffset / 60), 2);
	const minutes = addLeadingZeros(Math.floor(absOffset % 60), 2);
	return sign + hours + delimiter + minutes;
}
function formatTimezoneWithOptionalMinutes(offset, delimiter) {
	if (offset % 60 === 0) return (offset > 0 ? "-" : "+") + addLeadingZeros(Math.abs(offset) / 60, 2);
	return formatTimezone(offset, delimiter);
}
function formatTimezoneShort(offset, delimiter = "") {
	const sign = offset > 0 ? "-" : "+";
	const absOffset = Math.abs(offset);
	const hours = Math.floor(absOffset / 60);
	const minutes = absOffset % 60;
	if (minutes === 0) return sign + String(hours);
	return sign + String(hours) + delimiter + addLeadingZeros(minutes, 2);
}
// node_modules/.pnpm/date-fns-tz@3.2.0_date-fns@4.4.0/node_modules/date-fns-tz/dist/esm/_lib/getTimezoneOffsetInMilliseconds/index.js
/**
* Google Chrome as of 67.0.3396.87 introduced timezones with offset that includes seconds.
* They usually appear for dates that denote time before the timezones were introduced
* (e.g. for 'Europe/Prague' timezone the offset is GMT+00:57:44 before 1 October 1891
* and GMT+01:00:00 after that date)
*
* Date#getTimezoneOffset returns the offset in minutes and would return 57 for the example above,
* which would lead to incorrect calculations.
*
* This function returns the timezone offset in milliseconds that takes seconds in account.
*/
function getTimezoneOffsetInMilliseconds(date) {
	const utcDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds()));
	utcDate.setUTCFullYear(date.getFullYear());
	return +date - +utcDate;
}
// node_modules/.pnpm/date-fns-tz@3.2.0_date-fns@4.4.0/node_modules/date-fns-tz/dist/esm/_lib/tzPattern/index.js
/** Regex to identify the presence of a time zone specifier in a date string */
var tzPattern = /(Z|[+-]\d{2}(?::?\d{2})?| UTC| [a-zA-Z]+\/[a-zA-Z_]+(?:\/[a-zA-Z_]+)?)$/;
// node_modules/.pnpm/date-fns-tz@3.2.0_date-fns@4.4.0/node_modules/date-fns-tz/dist/esm/toDate/index.js
var MILLISECONDS_IN_HOUR = 36e5;
var MILLISECONDS_IN_MINUTE = 6e4;
var DEFAULT_ADDITIONAL_DIGITS = 2;
var patterns = {
	dateTimePattern: /^([0-9W+-]+)(T| )(.*)/,
	datePattern: /^([0-9W+-]+)(.*)/,
	plainTime: /:/,
	YY: /^(\d{2})$/,
	YYY: [
		/^([+-]\d{2})$/,
		/^([+-]\d{3})$/,
		/^([+-]\d{4})$/
	],
	YYYY: /^(\d{4})/,
	YYYYY: [
		/^([+-]\d{4})/,
		/^([+-]\d{5})/,
		/^([+-]\d{6})/
	],
	MM: /^-(\d{2})$/,
	DDD: /^-?(\d{3})$/,
	MMDD: /^-?(\d{2})-?(\d{2})$/,
	Www: /^-?W(\d{2})$/,
	WwwD: /^-?W(\d{2})-?(\d{1})$/,
	HH: /^(\d{2}([.,]\d*)?)$/,
	HHMM: /^(\d{2}):?(\d{2}([.,]\d*)?)$/,
	HHMMSS: /^(\d{2}):?(\d{2}):?(\d{2}([.,]\d*)?)$/,
	timeZone: tzPattern
};
/**
* @name toDate
* @category Common Helpers
* @summary Convert the given argument to an instance of Date.
*
* @description
* Convert the given argument to an instance of Date.
*
* If the argument is an instance of Date, the function returns its clone.
*
* If the argument is a number, it is treated as a timestamp.
*
* If an argument is a string, the function tries to parse it.
* Function accepts complete ISO 8601 formats as well as partial implementations.
* ISO 8601: http://en.wikipedia.org/wiki/ISO_8601
* If the function cannot parse the string or the values are invalid, it returns Invalid Date.
*
* If the argument is none of the above, the function returns Invalid Date.
*
* **Note**: *all* Date arguments passed to any *date-fns* function is processed by `toDate`.
* All *date-fns* functions will throw `RangeError` if `options.additionalDigits` is not 0, 1, 2 or undefined.
*
* @param argument the value to convert
* @param options the object with options. See [Options]{@link https://date-fns.org/docs/Options}
* @param {0|1|2} [options.additionalDigits=2] - the additional number of digits in the extended year format
* @param {string} [options.timeZone=''] - used to specify the IANA time zone offset of a date String.
*
* @returns the parsed date in the local time zone
* @throws {TypeError} 1 argument required
* @throws {RangeError} `options.additionalDigits` must be 0, 1 or 2
*
* @example
* // Convert string '2014-02-11T11:30:30' to date:
* const result = toDate('2014-02-11T11:30:30')
* //=> Tue Feb 11 2014 11:30:30
*
* @example
* // Convert string '+02014101' to date,
* // if the additional number of digits in the extended year format is 1:
* const result = toDate('+02014101', {additionalDigits: 1})
* //=> Fri Apr 11 2014 00:00:00
*/
function toDate(argument, options = {}) {
	if (arguments.length < 1) throw new TypeError("1 argument required, but only " + arguments.length + " present");
	if (argument === null) return /* @__PURE__ */ new Date(NaN);
	const additionalDigits = options.additionalDigits == null ? DEFAULT_ADDITIONAL_DIGITS : Number(options.additionalDigits);
	if (additionalDigits !== 2 && additionalDigits !== 1 && additionalDigits !== 0) throw new RangeError("additionalDigits must be 0, 1 or 2");
	if (argument instanceof Date || typeof argument === "object" && Object.prototype.toString.call(argument) === "[object Date]") return new Date(argument.getTime());
	else if (typeof argument === "number" || Object.prototype.toString.call(argument) === "[object Number]") return new Date(argument);
	else if (!(Object.prototype.toString.call(argument) === "[object String]")) return /* @__PURE__ */ new Date(NaN);
	const dateStrings = splitDateString(argument);
	const { year, restDateString } = parseYear(dateStrings.date, additionalDigits);
	const date = parseDate(restDateString, year);
	if (date === null || isNaN(date.getTime())) return /* @__PURE__ */ new Date(NaN);
	if (date) {
		const timestamp = date.getTime();
		let time = 0;
		let offset;
		if (dateStrings.time) {
			time = parseTime(dateStrings.time);
			if (time === null || isNaN(time)) return /* @__PURE__ */ new Date(NaN);
		}
		if (dateStrings.timeZone || options.timeZone) {
			offset = tzParseTimezone(dateStrings.timeZone || options.timeZone, new Date(timestamp + time));
			if (isNaN(offset)) return /* @__PURE__ */ new Date(NaN);
		} else {
			offset = getTimezoneOffsetInMilliseconds(new Date(timestamp + time));
			offset = getTimezoneOffsetInMilliseconds(new Date(timestamp + time + offset));
		}
		return new Date(timestamp + time + offset);
	} else return /* @__PURE__ */ new Date(NaN);
}
function splitDateString(dateString) {
	const dateStrings = {};
	let parts = patterns.dateTimePattern.exec(dateString);
	let timeString;
	if (!parts) {
		parts = patterns.datePattern.exec(dateString);
		if (parts) {
			dateStrings.date = parts[1];
			timeString = parts[2];
		} else {
			dateStrings.date = null;
			timeString = dateString;
		}
	} else {
		dateStrings.date = parts[1];
		timeString = parts[3];
	}
	if (timeString) {
		const token = patterns.timeZone.exec(timeString);
		if (token) {
			dateStrings.time = timeString.replace(token[1], "");
			dateStrings.timeZone = token[1].trim();
		} else dateStrings.time = timeString;
	}
	return dateStrings;
}
function parseYear(dateString, additionalDigits) {
	if (dateString) {
		const patternYYY = patterns.YYY[additionalDigits];
		const patternYYYYY = patterns.YYYYY[additionalDigits];
		let token = patterns.YYYY.exec(dateString) || patternYYYYY.exec(dateString);
		if (token) {
			const yearString = token[1];
			return {
				year: parseInt(yearString, 10),
				restDateString: dateString.slice(yearString.length)
			};
		}
		token = patterns.YY.exec(dateString) || patternYYY.exec(dateString);
		if (token) {
			const centuryString = token[1];
			return {
				year: parseInt(centuryString, 10) * 100,
				restDateString: dateString.slice(centuryString.length)
			};
		}
	}
	return { year: null };
}
function parseDate(dateString, year) {
	if (year === null) return null;
	let date;
	let month;
	let week;
	if (!dateString || !dateString.length) {
		date = /* @__PURE__ */ new Date(0);
		date.setUTCFullYear(year);
		return date;
	}
	let token = patterns.MM.exec(dateString);
	if (token) {
		date = /* @__PURE__ */ new Date(0);
		month = parseInt(token[1], 10) - 1;
		if (!validateDate(year, month)) return /* @__PURE__ */ new Date(NaN);
		date.setUTCFullYear(year, month);
		return date;
	}
	token = patterns.DDD.exec(dateString);
	if (token) {
		date = /* @__PURE__ */ new Date(0);
		const dayOfYear = parseInt(token[1], 10);
		if (!validateDayOfYearDate(year, dayOfYear)) return /* @__PURE__ */ new Date(NaN);
		date.setUTCFullYear(year, 0, dayOfYear);
		return date;
	}
	token = patterns.MMDD.exec(dateString);
	if (token) {
		date = /* @__PURE__ */ new Date(0);
		month = parseInt(token[1], 10) - 1;
		const day = parseInt(token[2], 10);
		if (!validateDate(year, month, day)) return /* @__PURE__ */ new Date(NaN);
		date.setUTCFullYear(year, month, day);
		return date;
	}
	token = patterns.Www.exec(dateString);
	if (token) {
		week = parseInt(token[1], 10) - 1;
		if (!validateWeekDate(week)) return /* @__PURE__ */ new Date(NaN);
		return dayOfISOWeekYear(year, week);
	}
	token = patterns.WwwD.exec(dateString);
	if (token) {
		week = parseInt(token[1], 10) - 1;
		const dayOfWeek = parseInt(token[2], 10) - 1;
		if (!validateWeekDate(week, dayOfWeek)) return /* @__PURE__ */ new Date(NaN);
		return dayOfISOWeekYear(year, week, dayOfWeek);
	}
	return null;
}
function parseTime(timeString) {
	let hours;
	let minutes;
	let token = patterns.HH.exec(timeString);
	if (token) {
		hours = parseFloat(token[1].replace(",", "."));
		if (!validateTime(hours)) return NaN;
		return hours % 24 * MILLISECONDS_IN_HOUR;
	}
	token = patterns.HHMM.exec(timeString);
	if (token) {
		hours = parseInt(token[1], 10);
		minutes = parseFloat(token[2].replace(",", "."));
		if (!validateTime(hours, minutes)) return NaN;
		return hours % 24 * MILLISECONDS_IN_HOUR + minutes * MILLISECONDS_IN_MINUTE;
	}
	token = patterns.HHMMSS.exec(timeString);
	if (token) {
		hours = parseInt(token[1], 10);
		minutes = parseInt(token[2], 10);
		const seconds = parseFloat(token[3].replace(",", "."));
		if (!validateTime(hours, minutes, seconds)) return NaN;
		return hours % 24 * MILLISECONDS_IN_HOUR + minutes * MILLISECONDS_IN_MINUTE + seconds * 1e3;
	}
	return null;
}
function dayOfISOWeekYear(isoWeekYear, week, day) {
	week = week || 0;
	day = day || 0;
	const date = /* @__PURE__ */ new Date(0);
	date.setUTCFullYear(isoWeekYear, 0, 4);
	const fourthOfJanuaryDay = date.getUTCDay() || 7;
	const diff = week * 7 + day + 1 - fourthOfJanuaryDay;
	date.setUTCDate(date.getUTCDate() + diff);
	return date;
}
var DAYS_IN_MONTH = [
	31,
	28,
	31,
	30,
	31,
	30,
	31,
	31,
	30,
	31,
	30,
	31
];
var DAYS_IN_MONTH_LEAP_YEAR = [
	31,
	29,
	31,
	30,
	31,
	30,
	31,
	31,
	30,
	31,
	30,
	31
];
function isLeapYearIndex(year) {
	return year % 400 === 0 || year % 4 === 0 && year % 100 !== 0;
}
function validateDate(year, month, date) {
	if (month < 0 || month > 11) return false;
	if (date != null) {
		if (date < 1) return false;
		const isLeapYear = isLeapYearIndex(year);
		if (isLeapYear && date > DAYS_IN_MONTH_LEAP_YEAR[month]) return false;
		if (!isLeapYear && date > DAYS_IN_MONTH[month]) return false;
	}
	return true;
}
function validateDayOfYearDate(year, dayOfYear) {
	if (dayOfYear < 1) return false;
	const isLeapYear = isLeapYearIndex(year);
	if (isLeapYear && dayOfYear > 366) return false;
	if (!isLeapYear && dayOfYear > 365) return false;
	return true;
}
function validateWeekDate(week, day) {
	if (week < 0 || week > 52) return false;
	if (day != null && (day < 0 || day > 6)) return false;
	return true;
}
function validateTime(hours, minutes, seconds) {
	if (hours < 0 || hours >= 25) return false;
	if (minutes != null && (minutes < 0 || minutes >= 60)) return false;
	if (seconds != null && (seconds < 0 || seconds >= 60)) return false;
	return true;
}
// node_modules/.pnpm/date-fns-tz@3.2.0_date-fns@4.4.0/node_modules/date-fns-tz/dist/esm/format/index.js
var tzFormattingTokensRegExp = /([xXOz]+)|''|'(''|[^'])+('|$)/g;
/**
* @name format
* @category Common Helpers
* @summary Format the date.
*
* @description
* Return the formatted date string in the given format. The result may consty by locale.
*
* > ⚠️ Please note that the `format` tokens differ from Moment.js and other libraries.
* > See: https://git.io/fxCyr
*
* The characters wrapped between two single quotes characters (') are escaped.
* Two single quotes in a row, whether inside or outside a quoted sequence, represent a 'real' single quote.
* (see the last example)
*
* Format of the string is based on Unicode Technical Standard #35:
* https://www.unicode.org/reports/tr35/tr35-dates.html#Date_Field_Symbol_Table
* with a few additions (see note 7 below the table).
*
* Accepted patterns:
* | Unit                            | Pattern | Result examples                   | Notes |
* |---------------------------------|---------|-----------------------------------|-------|
* | Era                             | G..GGG  | AD, BC                            |       |
* |                                 | GGGG    | Anno Domini, Before Christ        | 2     |
* |                                 | GGGGG   | A, B                              |       |
* | Calendar year                   | y       | 44, 1, 1900, 2017                 | 5     |
* |                                 | yo      | 44th, 1st, 0th, 17th              | 5,7   |
* |                                 | yy      | 44, 01, 00, 17                    | 5     |
* |                                 | yyy     | 044, 001, 1900, 2017              | 5     |
* |                                 | yyyy    | 0044, 0001, 1900, 2017            | 5     |
* |                                 | yyyyy   | ...                               | 3,5   |
* | Local week-numbering year       | Y       | 44, 1, 1900, 2017                 | 5     |
* |                                 | Yo      | 44th, 1st, 1900th, 2017th         | 5,7   |
* |                                 | YY      | 44, 01, 00, 17                    | 5,8   |
* |                                 | YYY     | 044, 001, 1900, 2017              | 5     |
* |                                 | YYYY    | 0044, 0001, 1900, 2017            | 5,8   |
* |                                 | YYYYY   | ...                               | 3,5   |
* | ISO week-numbering year         | R       | -43, 0, 1, 1900, 2017             | 5,7   |
* |                                 | RR      | -43, 00, 01, 1900, 2017           | 5,7   |
* |                                 | RRR     | -043, 000, 001, 1900, 2017        | 5,7   |
* |                                 | RRRR    | -0043, 0000, 0001, 1900, 2017     | 5,7   |
* |                                 | RRRRR   | ...                               | 3,5,7 |
* | Extended year                   | u       | -43, 0, 1, 1900, 2017             | 5     |
* |                                 | uu      | -43, 01, 1900, 2017               | 5     |
* |                                 | uuu     | -043, 001, 1900, 2017             | 5     |
* |                                 | uuuu    | -0043, 0001, 1900, 2017           | 5     |
* |                                 | uuuuu   | ...                               | 3,5   |
* | Quarter (formatting)            | Q       | 1, 2, 3, 4                        |       |
* |                                 | Qo      | 1st, 2nd, 3rd, 4th                | 7     |
* |                                 | QQ      | 01, 02, 03, 04                    |       |
* |                                 | QQQ     | Q1, Q2, Q3, Q4                    |       |
* |                                 | QQQQ    | 1st quarter, 2nd quarter, ...     | 2     |
* |                                 | QQQQQ   | 1, 2, 3, 4                        | 4     |
* | Quarter (stand-alone)           | q       | 1, 2, 3, 4                        |       |
* |                                 | qo      | 1st, 2nd, 3rd, 4th                | 7     |
* |                                 | qq      | 01, 02, 03, 04                    |       |
* |                                 | qqq     | Q1, Q2, Q3, Q4                    |       |
* |                                 | qqqq    | 1st quarter, 2nd quarter, ...     | 2     |
* |                                 | qqqqq   | 1, 2, 3, 4                        | 4     |
* | Month (formatting)              | M       | 1, 2, ..., 12                     |       |
* |                                 | Mo      | 1st, 2nd, ..., 12th               | 7     |
* |                                 | MM      | 01, 02, ..., 12                   |       |
* |                                 | MMM     | Jan, Feb, ..., Dec                |       |
* |                                 | MMMM    | January, February, ..., December  | 2     |
* |                                 | MMMMM   | J, F, ..., D                      |       |
* | Month (stand-alone)             | L       | 1, 2, ..., 12                     |       |
* |                                 | Lo      | 1st, 2nd, ..., 12th               | 7     |
* |                                 | LL      | 01, 02, ..., 12                   |       |
* |                                 | LLL     | Jan, Feb, ..., Dec                |       |
* |                                 | LLLL    | January, February, ..., December  | 2     |
* |                                 | LLLLL   | J, F, ..., D                      |       |
* | Local week of year              | w       | 1, 2, ..., 53                     |       |
* |                                 | wo      | 1st, 2nd, ..., 53th               | 7     |
* |                                 | ww      | 01, 02, ..., 53                   |       |
* | ISO week of year                | I       | 1, 2, ..., 53                     | 7     |
* |                                 | Io      | 1st, 2nd, ..., 53th               | 7     |
* |                                 | II      | 01, 02, ..., 53                   | 7     |
* | Day of month                    | d       | 1, 2, ..., 31                     |       |
* |                                 | do      | 1st, 2nd, ..., 31st               | 7     |
* |                                 | dd      | 01, 02, ..., 31                   |       |
* | Day of year                     | D       | 1, 2, ..., 365, 366               | 8     |
* |                                 | Do      | 1st, 2nd, ..., 365th, 366th       | 7     |
* |                                 | DD      | 01, 02, ..., 365, 366             | 8     |
* |                                 | DDD     | 001, 002, ..., 365, 366           |       |
* |                                 | DDDD    | ...                               | 3     |
* | Day of week (formatting)        | E..EEE  | Mon, Tue, Wed, ..., Su            |       |
* |                                 | EEEE    | Monday, Tuesday, ..., Sunday      | 2     |
* |                                 | EEEEE   | M, T, W, T, F, S, S               |       |
* |                                 | EEEEEE  | Mo, Tu, We, Th, Fr, Su, Sa        |       |
* | ISO day of week (formatting)    | i       | 1, 2, 3, ..., 7                   | 7     |
* |                                 | io      | 1st, 2nd, ..., 7th                | 7     |
* |                                 | ii      | 01, 02, ..., 07                   | 7     |
* |                                 | iii     | Mon, Tue, Wed, ..., Su            | 7     |
* |                                 | iiii    | Monday, Tuesday, ..., Sunday      | 2,7   |
* |                                 | iiiii   | M, T, W, T, F, S, S               | 7     |
* |                                 | iiiiii  | Mo, Tu, We, Th, Fr, Su, Sa        | 7     |
* | Local day of week (formatting)  | e       | 2, 3, 4, ..., 1                   |       |
* |                                 | eo      | 2nd, 3rd, ..., 1st                | 7     |
* |                                 | ee      | 02, 03, ..., 01                   |       |
* |                                 | eee     | Mon, Tue, Wed, ..., Su            |       |
* |                                 | eeee    | Monday, Tuesday, ..., Sunday      | 2     |
* |                                 | eeeee   | M, T, W, T, F, S, S               |       |
* |                                 | eeeeee  | Mo, Tu, We, Th, Fr, Su, Sa        |       |
* | Local day of week (stand-alone) | c       | 2, 3, 4, ..., 1                   |       |
* |                                 | co      | 2nd, 3rd, ..., 1st                | 7     |
* |                                 | cc      | 02, 03, ..., 01                   |       |
* |                                 | ccc     | Mon, Tue, Wed, ..., Su            |       |
* |                                 | cccc    | Monday, Tuesday, ..., Sunday      | 2     |
* |                                 | ccccc   | M, T, W, T, F, S, S               |       |
* |                                 | cccccc  | Mo, Tu, We, Th, Fr, Su, Sa        |       |
* | AM, PM                          | a..aaa  | AM, PM                            |       |
* |                                 | aaaa    | a.m., p.m.                        | 2     |
* |                                 | aaaaa   | a, p                              |       |
* | AM, PM, noon, midnight          | b..bbb  | AM, PM, noon, midnight            |       |
* |                                 | bbbb    | a.m., p.m., noon, midnight        | 2     |
* |                                 | bbbbb   | a, p, n, mi                       |       |
* | Flexible day period             | B..BBB  | at night, in the morning, ...     |       |
* |                                 | BBBB    | at night, in the morning, ...     | 2     |
* |                                 | BBBBB   | at night, in the morning, ...     |       |
* | Hour [1-12]                     | h       | 1, 2, ..., 11, 12                 |       |
* |                                 | ho      | 1st, 2nd, ..., 11th, 12th         | 7     |
* |                                 | hh      | 01, 02, ..., 11, 12               |       |
* | Hour [0-23]                     | H       | 0, 1, 2, ..., 23                  |       |
* |                                 | Ho      | 0th, 1st, 2nd, ..., 23rd          | 7     |
* |                                 | HH      | 00, 01, 02, ..., 23               |       |
* | Hour [0-11]                     | K       | 1, 2, ..., 11, 0                  |       |
* |                                 | Ko      | 1st, 2nd, ..., 11th, 0th          | 7     |
* |                                 | KK      | 1, 2, ..., 11, 0                  |       |
* | Hour [1-24]                     | k       | 24, 1, 2, ..., 23                 |       |
* |                                 | ko      | 24th, 1st, 2nd, ..., 23rd         | 7     |
* |                                 | kk      | 24, 01, 02, ..., 23               |       |
* | Minute                          | m       | 0, 1, ..., 59                     |       |
* |                                 | mo      | 0th, 1st, ..., 59th               | 7     |
* |                                 | mm      | 00, 01, ..., 59                   |       |
* | Second                          | s       | 0, 1, ..., 59                     |       |
* |                                 | so      | 0th, 1st, ..., 59th               | 7     |
* |                                 | ss      | 00, 01, ..., 59                   |       |
* | Fraction of second              | S       | 0, 1, ..., 9                      |       |
* |                                 | SS      | 00, 01, ..., 99                   |       |
* |                                 | SSS     | 000, 0001, ..., 999               |       |
* |                                 | SSSS    | ...                               | 3     |
* | Timezone (ISO-8601 w/ Z)        | X       | -08, +0530, Z                     |       |
* |                                 | XX      | -0800, +0530, Z                   |       |
* |                                 | XXX     | -08:00, +05:30, Z                 |       |
* |                                 | XXXX    | -0800, +0530, Z, +123456          | 2     |
* |                                 | XXXXX   | -08:00, +05:30, Z, +12:34:56      |       |
* | Timezone (ISO-8601 w/o Z)       | x       | -08, +0530, +00                   |       |
* |                                 | xx      | -0800, +0530, +0000               |       |
* |                                 | xxx     | -08:00, +05:30, +00:00            | 2     |
* |                                 | xxxx    | -0800, +0530, +0000, +123456      |       |
* |                                 | xxxxx   | -08:00, +05:30, +00:00, +12:34:56 |       |
* | Timezone (GMT)                  | O...OOO | GMT-8, GMT+5:30, GMT+0            |       |
* |                                 | OOOO    | GMT-08:00, GMT+05:30, GMT+00:00   | 2     |
* | Timezone (specific non-locat.)  | z...zzz | PDT, EST, CEST                    | 6     |
* |                                 | zzzz    | Pacific Daylight Time             | 2,6   |
* | Seconds timestamp               | t       | 512969520                         | 7     |
* |                                 | tt      | ...                               | 3,7   |
* | Milliseconds timestamp          | T       | 512969520900                      | 7     |
* |                                 | TT      | ...                               | 3,7   |
* | Long localized date             | P       | 05/29/1453                        | 7     |
* |                                 | PP      | May 29, 1453                      | 7     |
* |                                 | PPP     | May 29th, 1453                    | 7     |
* |                                 | PPPP    | Sunday, May 29th, 1453            | 2,7   |
* | Long localized time             | p       | 12:00 AM                          | 7     |
* |                                 | pp      | 12:00:00 AM                       | 7     |
* |                                 | ppp     | 12:00:00 AM GMT+2                 | 7     |
* |                                 | pppp    | 12:00:00 AM GMT+02:00             | 2,7   |
* | Combination of date and time    | Pp      | 05/29/1453, 12:00 AM              | 7     |
* |                                 | PPpp    | May 29, 1453, 12:00:00 AM         | 7     |
* |                                 | PPPppp  | May 29th, 1453 at ...             | 7     |
* |                                 | PPPPpppp| Sunday, May 29th, 1453 at ...     | 2,7   |
* Notes:
* 1. "Formatting" units (e.g. formatting quarter) in the default en-US locale
*    are the same as "stand-alone" units, but are different in some languages.
*    "Formatting" units are declined according to the rules of the language
*    in the context of a date. "Stand-alone" units are always nominative singular:
*
*    `format(new Date(2017, 10, 6), 'do LLLL', {locale: cs}) //=> '6. listopad'`
*
*    `format(new Date(2017, 10, 6), 'do MMMM', {locale: cs}) //=> '6. listopadu'`
*
* 2. Any sequence of the identical letters is a pattern, unless it is escaped by
*    the single quote characters (see below).
*    If the sequence is longer than listed in table (e.g. `EEEEEEEEEEE`)
*    the output will be the same as default pattern for this unit, usually
*    the longest one (in case of ISO weekdays, `EEEE`). Default patterns for units
*    are marked with "2" in the last column of the table.
*
*    `format(new Date(2017, 10, 6), 'MMM') //=> 'Nov'`
*
*    `format(new Date(2017, 10, 6), 'MMMM') //=> 'November'`
*
*    `format(new Date(2017, 10, 6), 'MMMMM') //=> 'N'`
*
*    `format(new Date(2017, 10, 6), 'MMMMMM') //=> 'November'`
*
*    `format(new Date(2017, 10, 6), 'MMMMMMM') //=> 'November'`
*
* 3. Some patterns could be unlimited length (such as `yyyyyyyy`).
*    The output will be padded with zeros to match the length of the pattern.
*
*    `format(new Date(2017, 10, 6), 'yyyyyyyy') //=> '00002017'`
*
* 4. `QQQQQ` and `qqqqq` could be not strictly numerical in some locales.
*    These tokens represent the shortest form of the quarter.
*
* 5. The main difference between `y` and `u` patterns are B.C. years:
*
*    | Year | `y` | `u` |
*    |------|-----|-----|
*    | AC 1 |   1 |   1 |
*    | BC 1 |   1 |   0 |
*    | BC 2 |   2 |  -1 |
*
*    Also `yy` always returns the last two digits of a year,
*    while `uu` pads single digit years to 2 characters and returns other years unchanged:
*
*    | Year | `yy` | `uu` |
*    |------|------|------|
*    | 1    |   01 |   01 |
*    | 14   |   14 |   14 |
*    | 376  |   76 |  376 |
*    | 1453 |   53 | 1453 |
*
*    The same difference is true for local and ISO week-numbering years (`Y` and `R`),
*    except local week-numbering years are dependent on `options.weekStartsOn`
*    and `options.firstWeekContainsDate` (compare [getISOWeekYear]{@link https://date-fns.org/docs/getISOWeekYear}
*    and [getWeekYear]{@link https://date-fns.org/docs/getWeekYear}).
*
* 6. Specific non-location timezones are created using the Intl browser API. The output is determined by the
*    preferred standard of the current locale (en-US by default) which may not always give the expected result.
*    For this reason it is recommended to supply a `locale` in the format options when formatting a time zone name.
*
* 7. These patterns are not in the Unicode Technical Standard #35:
*    - `i`: ISO day of week
*    - `I`: ISO week of year
*    - `R`: ISO week-numbering year
*    - `t`: seconds timestamp
*    - `T`: milliseconds timestamp
*    - `o`: ordinal number modifier
*    - `P`: long localized date
*    - `p`: long localized time
*
* 8. These tokens are often confused with others. See: https://git.io/fxCyr
*
*
* ### v2.0.0 breaking changes:
*
* - [Changes that are common for the whole
*   library](https://github.com/date-fns/date-fns/blob/master/docs/upgradeGuide.md#Common-Changes).
*
* - The second argument is now required for the sake of explicitness.
*
*   ```javascript
*   // Before v2.0.0
*   format(new Date(2016, 0, 1))
*
*   // v2.0.0 onward
*   format(new Date(2016, 0, 1), "yyyy-MM-dd'T'HH:mm:ss.SSSxxx")
*   ```
*
* - New format string API for `format` function
*   which is based on [Unicode Technical Standard
*   #35](https://www.unicode.org/reports/tr35/tr35-dates.html#Date_Field_Symbol_Table). See [this
*   post](https://blog.date-fns.org/post/unicode-tokens-in-date-fns-v2-sreatyki91jg) for more details.
*
* - Characters are now escaped using single quote symbols (`'`) instead of square brackets.
*
* @param date the original date
* @param formatStr the string of tokens
* @param options the object with options. See [Options]{@link https://date-fns.org/docs/Options}
* @param {0|1|2} [options.additionalDigits=2] - passed to `toDate`. See [toDate]{@link
*   https://date-fns.org/docs/toDate}
* @param {0|1|2|3|4|5|6} [options.weekStartsOn=0] - the index of the first day of the week (0 - Sunday)
* @param {Number} [options.firstWeekContainsDate=1] - the day of January, which is
* @param {Locale} [options.locale=defaultLocale] - the locale object. See
*   [Locale]{@link https://date-fns.org/docs/Locale}
* @param {Boolean} [options.awareOfUnicodeTokens=false] - if true, allows usage of Unicode tokens causes confusion:
*   - Some of the day of year tokens (`D`, `DD`) that are confused with the day of month tokens (`d`, `dd`).
*   - Some of the local week-numbering year tokens (`YY`, `YYYY`) that are confused with the calendar year tokens
*   (`yy`, `yyyy`). See: https://git.io/fxCyr
* @param {String} [options.timeZone=''] - used to specify the IANA time zone offset of a date String.
* @param {Date|Number} [options.originalDate] - can be used to pass the original unmodified date to `format` to
*   improve correctness of the replaced timezone token close to the DST threshold.
* @throws {TypeError} 2 arguments required
* @throws {RangeError} `options.additionalDigits` must be 0, 1 or 2
* @throws {RangeError} `options.locale` must contain `localize` property
* @throws {RangeError} `options.locale` must contain `formatLong` property
* @throws {RangeError} `options.weekStartsOn` must be between 0 and 6
* @throws {RangeError} `options.firstWeekContainsDate` must be between 1 and 7
* @throws {RangeError} `options.awareOfUnicodeTokens` must be set to `true` to use `XX` token; see:
*   https://git.io/fxCyr
*
* @example
* // Represent 11 February 2014 in middle-endian format:
* const result = format(new Date(2014, 1, 11), 'MM/dd/yyyy')
* //=> '02/11/2014'
*
* @example
* // Represent 2 July 2014 in Esperanto:
* import { eoLocale } from 'date-fns/locale/eo'
* const result = format(new Date(2014, 6, 2), "do 'de' MMMM yyyy", {
*   locale: eoLocale
* })
* //=> '2-a de julio 2014'
*
* @example
* // Escape string by single quote characters:
* const result = format(new Date(2014, 6, 2, 15), "h 'o''clock'")
* //=> "3 o'clock"
*/
function format(date, formatStr, options = {}) {
	formatStr = String(formatStr);
	const matches = formatStr.match(tzFormattingTokensRegExp);
	if (matches) {
		const d = toDate(options.originalDate || date, options);
		formatStr = matches.reduce(function(result, token) {
			if (token[0] === "'") return result;
			const pos = result.indexOf(token);
			const precededByQuotedSection = result[pos - 1] === "'";
			const replaced = result.replace(token, "'" + formatters[token[0]](d, token, options) + "'");
			return precededByQuotedSection ? replaced.substring(0, pos - 1) + replaced.substring(pos + 1) : replaced;
		}, formatStr);
	}
	return format$1(date, formatStr, options);
}
// node_modules/.pnpm/date-fns-tz@3.2.0_date-fns@4.4.0/node_modules/date-fns-tz/dist/esm/toZonedTime/index.js
/**
* @name toZonedTime
* @category Time Zone Helpers
* @summary Get a date/time representing local time in a given time zone from the UTC date
*
* @description
* Returns a date instance with values representing the local time in the time zone
* specified of the UTC time from the date provided. In other words, when the new date
* is formatted it will show the equivalent hours in the target time zone regardless
* of the current system time zone.
*
* @param date the date with the relevant UTC time
* @param timeZone the time zone to get local time for, can be an offset or IANA time zone
* @param options the object with options. See [Options]{@link https://date-fns.org/docs/Options}
* @param {0|1|2} [options.additionalDigits=2] - passed to `toDate`. See [toDate]{@link https://date-fns.org/docs/toDate}
*
* @throws {TypeError} 2 arguments required
* @throws {RangeError} `options.additionalDigits` must be 0, 1 or 2
*
* @example
* // In June 10am UTC is 6am in New York (-04:00)
* const result = toZonedTime('2014-06-25T10:00:00.000Z', 'America/New_York')
* //=> Jun 25 2014 06:00:00
*/
function toZonedTime(date, timeZone, options) {
	date = toDate(date, options);
	const offsetMilliseconds = tzParseTimezone(timeZone, date, true);
	const d = new Date(date.getTime() - offsetMilliseconds);
	const resultDate = /* @__PURE__ */ new Date(0);
	resultDate.setFullYear(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
	resultDate.setHours(d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds(), d.getUTCMilliseconds());
	return resultDate;
}
// node_modules/.pnpm/date-fns-tz@3.2.0_date-fns@4.4.0/node_modules/date-fns-tz/dist/esm/formatInTimeZone/index.js
/**
* @name formatInTimeZone
* @category Time Zone Helpers
* @summary Gets the offset in milliseconds between the time zone and Universal Coordinated Time (UTC)
*
* @param date the date representing the local time / real UTC time
* @param timeZone the time zone this date should be formatted for; can be an offset or IANA time zone
* @param formatStr the string of tokens
* @param options the object with options. See [Options]{@link https://date-fns.org/docs/Options}
* @param {0|1|2} [options.additionalDigits=2] - passed to `toDate`. See [toDate]{@link
*   https://date-fns.org/docs/toDate}
* @param {0|1|2|3|4|5|6} [options.weekStartsOn=0] - the index of the first day of the week (0 - Sunday)
* @param {Number} [options.firstWeekContainsDate=1] - the day of January, which is
* @param {Locale} [options.locale=defaultLocale] - the locale object. See
*   [Locale]{@link https://date-fns.org/docs/Locale}
* @param {Boolean} [options.awareOfUnicodeTokens=false] - if true, allows usage of Unicode tokens causes confusion:
*   - Some of the day of year tokens (`D`, `DD`) that are confused with the day of month tokens (`d`, `dd`).
*   - Some of the local week-numbering year tokens (`YY`, `YYYY`) that are confused with the calendar year tokens
*   (`yy`, `yyyy`). See: https://git.io/fxCyr
* @param {String} [options.timeZone=''] - used to specify the IANA time zone offset of a date String.
*/
function formatInTimeZone(date, timeZone, formatStr, options) {
	options = {
		...options,
		timeZone,
		originalDate: date
	};
	return format(toZonedTime(date, timeZone, { timeZone: options.timeZone }), formatStr, options);
}
// src/core/recorrencia/datas.ts
var FUSO = "Europe/Lisbon";
var RE_DATA = /^(\d{4})-(\d{2})-(\d{2})$/;
function dataLocal(s) {
	const m = RE_DATA.exec(s);
	if (!m) throw new Error(`Data inválida: ${s}`);
	const [a, me, d] = [
		Number(m[1]),
		Number(m[2]),
		Number(m[3])
	];
	if (me < 1 || me > 12 || d < 1 || d > ultimoDiaDoMes(a, me)) throw new Error(`Data inválida: ${s}`);
	return s;
}
function partes(d) {
	const [a, m, di] = d.split("-").map(Number);
	return {
		ano: a,
		mes: m,
		dia: di
	};
}
function deParts(ano, mes, dia) {
	const p = (n, l = 2) => String(n).padStart(l, "0");
	return `${p(ano, 4)}-${p(mes)}-${p(dia)}`;
}
function ultimoDiaDoMes(ano, mes) {
	return new Date(Date.UTC(ano, mes, 0)).getUTCDate();
}
var DIA_MS = 864e5;
var paraUtc = (d) => {
	const { ano, mes, dia } = partes(d);
	return Date.UTC(ano, mes - 1, dia);
};
var deUtc = (ms) => {
	const x = new Date(ms);
	return deParts(x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate());
};
var somarDias = (d, n) => deUtc(paraUtc(d) + n * DIA_MS);
/** Dias de `a` até `b` (b − a). */
var diasEntre = (a, b) => Math.round((paraUtc(b) - paraUtc(a)) / DIA_MS);
/** 1 = segunda … 7 = domingo (a semana começa à segunda). */
function diaDaSemana(d) {
	const w = new Date(paraUtc(d)).getUTCDay();
	return w === 0 ? 7 : w;
}
/** Segunda-feira da semana de `d`. */
var inicioDaSemana = (d) => somarDias(d, 1 - diaDaSemana(d));
/**
* Dia `dia` do mês, ou o último dia se o mês for mais curto (31 → 30, 28 ou 29).
* `dia = -1` significa sempre o último dia.
*/
function diaNoMes(ano, mes, dia) {
	const ultimo = ultimoDiaDoMes(ano, mes);
	return deParts(ano, mes, dia === -1 ? ultimo : Math.min(dia, ultimo));
}
/** Soma meses mantendo o dia de referência (`diaRef`, por omissão o dia de `d`), com limite ao fim do mês. */
function somarMeses(d, n, diaRef) {
	const { ano, mes, dia } = partes(d);
	const total = ano * 12 + (mes - 1) + n;
	return diaNoMes(Math.floor(total / 12), total % 12 + 1, diaRef ?? dia);
}
var comparar = (a, b) => a < b ? -1 : a > b ? 1 : 0;
var maxData = (a, b) => a >= b ? a : b;
/** O dia de hoje no calendário de Lisboa. */
var hojeEmLisboa = (agora = /* @__PURE__ */ new Date()) => formatInTimeZone(agora, FUSO, "yyyy-MM-dd");
/** Hora local de Lisboa "HH:mm" de um instante. */
var horaEmLisboa = (instante) => formatInTimeZone(instante, FUSO, "HH:mm");
/**
* Converte data + hora de Lisboa num instante (dúvida 15):
* - hora que não existe (último domingo de março, 01:00–01:59) → primeira hora válida a seguir (02:00);
* - hora repetida (último domingo de outubro, 01:00–01:59) → a primeira das duas (ainda em hora de verão).
*/
function instanteEmLisboa(data, hora) {
	const [h, m] = hora.split(":").map(Number);
	const { ano, mes, dia } = partes(data);
	const localComoUtc = Date.UTC(ano, mes - 1, dia, h, m);
	const alvo = `${data} ${hora.padStart(5, "0")}`;
	const candidatos = [localComoUtc - 36e5, localComoUtc].map((ms) => new Date(ms)).filter((i) => formatInTimeZone(i, FUSO, "yyyy-MM-dd HH:mm") === alvo);
	if (candidatos.length > 0) return candidatos[0];
	return primeiraValidaDepois(alvo, localComoUtc);
}
function primeiraValidaDepois(alvo, localComoUtc) {
	for (let ms = localComoUtc - 36e5; ms <= localComoUtc + 36e5; ms += 6e4) {
		const i = new Date(ms);
		if (formatInTimeZone(i, "Europe/Lisbon", "yyyy-MM-dd HH:mm") > alvo) return i;
	}
	throw new Error(`Hora impossível em Lisboa: ${alvo}`);
}
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/weekday.js
var ALL_WEEKDAYS = [
	"MO",
	"TU",
	"WE",
	"TH",
	"FR",
	"SA",
	"SU"
];
var Weekday = function() {
	function Weekday(weekday, n) {
		if (n === 0) throw new Error("Can't create weekday with n == 0");
		this.weekday = weekday;
		this.n = n;
	}
	Weekday.fromStr = function(str) {
		return new Weekday(ALL_WEEKDAYS.indexOf(str));
	};
	Weekday.prototype.nth = function(n) {
		return this.n === n ? this : new Weekday(this.weekday, n);
	};
	Weekday.prototype.equals = function(other) {
		return this.weekday === other.weekday && this.n === other.n;
	};
	Weekday.prototype.toString = function() {
		var s = ALL_WEEKDAYS[this.weekday];
		if (this.n) s = (this.n > 0 ? "+" : "") + String(this.n) + s;
		return s;
	};
	Weekday.prototype.getJsWeekday = function() {
		return this.weekday === 6 ? 0 : this.weekday + 1;
	};
	return Weekday;
}();
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/helpers.js
var isPresent = function(value) {
	return value !== null && value !== void 0;
};
var isNumber = function(value) {
	return typeof value === "number";
};
var isWeekdayStr = function(value) {
	return typeof value === "string" && ALL_WEEKDAYS.includes(value);
};
var isArray = Array.isArray;
/**
* Simplified version of python's range()
*/
var range = function(start, end) {
	if (end === void 0) end = start;
	if (arguments.length === 1) {
		end = start;
		start = 0;
	}
	var rang = [];
	for (var i = start; i < end; i++) rang.push(i);
	return rang;
};
var repeat = function(value, times) {
	var i = 0;
	var array = [];
	if (isArray(value)) for (; i < times; i++) array[i] = [].concat(value);
	else for (; i < times; i++) array[i] = value;
	return array;
};
var toArray = function(item) {
	if (isArray(item)) return item;
	return [item];
};
function padStart(item, targetLength, padString) {
	if (padString === void 0) padString = " ";
	var str = String(item);
	targetLength = targetLength >> 0;
	if (str.length > targetLength) return String(str);
	targetLength = targetLength - str.length;
	if (targetLength > padString.length) padString += repeat(padString, targetLength / padString.length);
	return padString.slice(0, targetLength) + String(str);
}
/**
* Python like split
*/
var split = function(str, sep, num) {
	var splits = str.split(sep);
	return num ? splits.slice(0, num).concat([splits.slice(num).join(sep)]) : splits;
};
/**
* closure/goog/math/math.js:modulo
* Copyright 2006 The Closure Library Authors.
* The % operator in JavaScript returns the remainder of a / b, but differs from
* some other languages in that the result will have the same sign as the
* dividend. For example, -1 % 8 == -1, whereas in some other languages
* (such as Python) the result would be 7. This function emulates the more
* correct modulo behavior, which is useful for certain applications such as
* calculating an offset index in a circular list.
*
* @param {number} a The dividend.
* @param {number} b The divisor.
* @return {number} a % b where the result is between 0 and b (either 0 <= x < b
* or b < x <= 0, depending on the sign of b).
*/
var pymod = function(a, b) {
	var r = a % b;
	return r * b < 0 ? r + b : r;
};
/**
* @see: <http://docs.python.org/library/functions.html#divmod>
*/
var divmod = function(a, b) {
	return {
		div: Math.floor(a / b),
		mod: pymod(a, b)
	};
};
var empty = function(obj) {
	return !isPresent(obj) || obj.length === 0;
};
/**
* Python-like boolean
*
* @return {Boolean} value of an object/primitive, taking into account
* the fact that in Python an empty list's/tuple's
* boolean value is False, whereas in JS it's true
*/
var notEmpty = function(obj) {
	return !empty(obj);
};
/**
* Return true if a value is in an array
*/
var includes = function(arr, val) {
	return notEmpty(arr) && arr.indexOf(val) !== -1;
};
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/dateutil.js
var datetime = function(y, m, d, h, i, s) {
	if (h === void 0) h = 0;
	if (i === void 0) i = 0;
	if (s === void 0) s = 0;
	return new Date(Date.UTC(y, m - 1, d, h, i, s));
};
/**
* General date-related utilities.
* Also handles several incompatibilities between JavaScript and Python
*
*/
var MONTH_DAYS = [
	31,
	28,
	31,
	30,
	31,
	30,
	31,
	31,
	30,
	31,
	30,
	31
];
/**
* Number of milliseconds of one day
*/
var ONE_DAY = 864e5;
/**
* Python uses 1-Jan-1 as the base for calculating ordinals but we don't
* want to confuse the JS engine with milliseconds > Number.MAX_NUMBER,
* therefore we use 1-Jan-1970 instead
*/
var ORDINAL_BASE = datetime(1970, 1, 1);
/**
* Python: MO-SU: 0 - 6
* JS: SU-SAT 0 - 6
*/
var PY_WEEKDAYS = [
	6,
	0,
	1,
	2,
	3,
	4,
	5
];
var isLeapYear = function(year) {
	return year % 4 === 0 && year % 100 !== 0 || year % 400 === 0;
};
var isDate = function(value) {
	return value instanceof Date;
};
var isValidDate = function(value) {
	return isDate(value) && !isNaN(value.getTime());
};
/**
* @see: <http://www.mcfedries.com/JavaScript/DaysBetween.asp>
*/
var daysBetween = function(date1, date2) {
	var differencems = date1.getTime() - date2.getTime();
	return Math.round(differencems / ONE_DAY);
};
/**
* @see: <http://docs.python.org/library/datetime.html#datetime.date.toordinal>
*/
var toOrdinal = function(date) {
	return daysBetween(date, ORDINAL_BASE);
};
/**
* @see - <http://docs.python.org/library/datetime.html#datetime.date.fromordinal>
*/
var fromOrdinal = function(ordinal) {
	return new Date(ORDINAL_BASE.getTime() + ordinal * ONE_DAY);
};
var getMonthDays = function(date) {
	var month = date.getUTCMonth();
	return month === 1 && isLeapYear(date.getUTCFullYear()) ? 29 : MONTH_DAYS[month];
};
/**
* @return {Number} python-like weekday
*/
var getWeekday = function(date) {
	return PY_WEEKDAYS[date.getUTCDay()];
};
/**
* @see: <http://docs.python.org/library/calendar.html#calendar.monthrange>
*/
var monthRange = function(year, month) {
	var date = datetime(year, month + 1, 1);
	return [getWeekday(date), getMonthDays(date)];
};
/**
* @see: <http://docs.python.org/library/datetime.html#datetime.datetime.combine>
*/
var combine = function(date, time) {
	time = time || date;
	return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), time.getHours(), time.getMinutes(), time.getSeconds(), time.getMilliseconds()));
};
var clone = function(date) {
	return new Date(date.getTime());
};
var cloneDates = function(dates) {
	var clones = [];
	for (var i = 0; i < dates.length; i++) clones.push(clone(dates[i]));
	return clones;
};
/**
* Sorts an array of Date or Time objects
*/
var sort = function(dates) {
	dates.sort(function(a, b) {
		return a.getTime() - b.getTime();
	});
};
var timeToUntilString = function(time, utc) {
	if (utc === void 0) utc = true;
	var date = new Date(time);
	return [
		padStart(date.getUTCFullYear().toString(), 4, "0"),
		padStart(date.getUTCMonth() + 1, 2, "0"),
		padStart(date.getUTCDate(), 2, "0"),
		"T",
		padStart(date.getUTCHours(), 2, "0"),
		padStart(date.getUTCMinutes(), 2, "0"),
		padStart(date.getUTCSeconds(), 2, "0"),
		utc ? "Z" : ""
	].join("");
};
var untilStringToDate = function(until) {
	var bits = /^(\d{4})(\d{2})(\d{2})(T(\d{2})(\d{2})(\d{2})Z?)?$/.exec(until);
	if (!bits) throw new Error("Invalid UNTIL value: ".concat(until));
	return new Date(Date.UTC(parseInt(bits[1], 10), parseInt(bits[2], 10) - 1, parseInt(bits[3], 10), parseInt(bits[5], 10) || 0, parseInt(bits[6], 10) || 0, parseInt(bits[7], 10) || 0));
};
var dateTZtoISO8601 = function(date, timeZone) {
	return date.toLocaleString("sv-SE", { timeZone }).replace(" ", "T") + "Z";
};
var dateInTimeZone = function(date, timeZone) {
	var localTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
	var dateInLocalTZ = new Date(dateTZtoISO8601(date, localTimeZone));
	var tzOffset = new Date(dateTZtoISO8601(date, timeZone !== null && timeZone !== void 0 ? timeZone : "UTC")).getTime() - dateInLocalTZ.getTime();
	return new Date(date.getTime() - tzOffset);
};
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/iterresult.js
/**
* This class helps us to emulate python's generators, sorta.
*/
var IterResult = function() {
	function IterResult(method, args) {
		this.minDate = null;
		this.maxDate = null;
		this._result = [];
		this.total = 0;
		this.method = method;
		this.args = args;
		if (method === "between") {
			this.maxDate = args.inc ? args.before : /* @__PURE__ */ new Date(args.before.getTime() - 1);
			this.minDate = args.inc ? args.after : new Date(args.after.getTime() + 1);
		} else if (method === "before") this.maxDate = args.inc ? args.dt : /* @__PURE__ */ new Date(args.dt.getTime() - 1);
		else if (method === "after") this.minDate = args.inc ? args.dt : new Date(args.dt.getTime() + 1);
	}
	/**
	* Possibly adds a date into the result.
	*
	* @param {Date} date - the date isn't necessarly added to the result
	* list (if it is too late/too early)
	* @return {Boolean} true if it makes sense to continue the iteration
	* false if we're done.
	*/
	IterResult.prototype.accept = function(date) {
		++this.total;
		var tooEarly = this.minDate && date < this.minDate;
		var tooLate = this.maxDate && date > this.maxDate;
		if (this.method === "between") {
			if (tooEarly) return true;
			if (tooLate) return false;
		} else if (this.method === "before") {
			if (tooLate) return false;
		} else if (this.method === "after") {
			if (tooEarly) return true;
			this.add(date);
			return false;
		}
		return this.add(date);
	};
	/**
	*
	* @param {Date} date that is part of the result.
	* @return {Boolean} whether we are interested in more values.
	*/
	IterResult.prototype.add = function(date) {
		this._result.push(date);
		return true;
	};
	/**
	* 'before' and 'after' return only one date, whereas 'all'
	* and 'between' an array.
	*
	* @return {Date,Array?}
	*/
	IterResult.prototype.getValue = function() {
		var res = this._result;
		switch (this.method) {
			case "all":
			case "between": return res;
			default: return res.length ? res[res.length - 1] : null;
		}
	};
	IterResult.prototype.clone = function() {
		return new IterResult(this.method, this.args);
	};
	return IterResult;
}();
// node_modules/.pnpm/tslib@2.9.1/node_modules/tslib/tslib.es6.mjs
/******************************************************************************
Copyright (c) Microsoft Corporation.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE.
***************************************************************************** */
var extendStatics = function(d, b) {
	extendStatics = Object.setPrototypeOf || { __proto__: [] } instanceof Array && function(d, b) {
		d.__proto__ = b;
	} || function(d, b) {
		for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p];
	};
	return extendStatics(d, b);
};
function __extends(d, b) {
	if (typeof b !== "function" && b !== null) throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
	extendStatics(d, b);
	function __() {
		this.constructor = d;
	}
	d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
}
var __assign = function() {
	__assign = Object.assign || function __assign(t) {
		for (var s, i = 1, n = arguments.length; i < n; i++) {
			s = arguments[i];
			for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p)) t[p] = s[p];
		}
		return t;
	};
	return __assign.apply(this, arguments);
};
function __spreadArray(to, from, pack) {
	if (pack || arguments.length === 2) {
		for (var i = 0, l = from.length, ar; i < l; i++) if (ar || !(i in from)) {
			if (!ar) ar = Array.prototype.slice.call(from, 0, i);
			ar[i] = from[i];
		}
	}
	return to.concat(ar || Array.prototype.slice.call(from));
}
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/callbackiterresult.js
/**
* IterResult subclass that calls a callback function on each add,
* and stops iterating when the callback returns false.
*/
var CallbackIterResult = function(_super) {
	__extends(CallbackIterResult, _super);
	function CallbackIterResult(method, args, iterator) {
		var _this = _super.call(this, method, args) || this;
		_this.iterator = iterator;
		return _this;
	}
	CallbackIterResult.prototype.add = function(date) {
		if (this.iterator(date, this._result.length)) {
			this._result.push(date);
			return true;
		}
		return false;
	};
	return CallbackIterResult;
}(IterResult);
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/nlp/i18n.js
var ENGLISH = {
	dayNames: [
		"Sunday",
		"Monday",
		"Tuesday",
		"Wednesday",
		"Thursday",
		"Friday",
		"Saturday"
	],
	monthNames: [
		"January",
		"February",
		"March",
		"April",
		"May",
		"June",
		"July",
		"August",
		"September",
		"October",
		"November",
		"December"
	],
	tokens: {
		SKIP: /^[ \r\n\t]+|^\.$/,
		number: /^[1-9][0-9]*/,
		numberAsText: /^(one|two|three)/i,
		every: /^every/i,
		"day(s)": /^days?/i,
		"weekday(s)": /^weekdays?/i,
		"week(s)": /^weeks?/i,
		"hour(s)": /^hours?/i,
		"minute(s)": /^minutes?/i,
		"month(s)": /^months?/i,
		"year(s)": /^years?/i,
		on: /^(on|in)/i,
		at: /^(at)/i,
		the: /^the/i,
		first: /^first/i,
		second: /^second/i,
		third: /^third/i,
		nth: /^([1-9][0-9]*)(\.|th|nd|rd|st)/i,
		last: /^last/i,
		for: /^for/i,
		"time(s)": /^times?/i,
		until: /^(un)?til/i,
		monday: /^mo(n(day)?)?/i,
		tuesday: /^tu(e(s(day)?)?)?/i,
		wednesday: /^we(d(n(esday)?)?)?/i,
		thursday: /^th(u(r(sday)?)?)?/i,
		friday: /^fr(i(day)?)?/i,
		saturday: /^sa(t(urday)?)?/i,
		sunday: /^su(n(day)?)?/i,
		january: /^jan(uary)?/i,
		february: /^feb(ruary)?/i,
		march: /^mar(ch)?/i,
		april: /^apr(il)?/i,
		may: /^may/i,
		june: /^june?/i,
		july: /^july?/i,
		august: /^aug(ust)?/i,
		september: /^sep(t(ember)?)?/i,
		october: /^oct(ober)?/i,
		november: /^nov(ember)?/i,
		december: /^dec(ember)?/i,
		comma: /^(,\s*|(and|or)\s*)+/i
	}
};
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/nlp/totext.js
/**
* Return true if a value is in an array
*/
var contains = function(arr, val) {
	return arr.indexOf(val) !== -1;
};
var defaultGetText = function(id) {
	return id.toString();
};
var defaultDateFormatter = function(year, month, day) {
	return "".concat(month, " ").concat(day, ", ").concat(year);
};
/**
*
* @param {RRule} rrule
* Optional:
* @param {Function} gettext function
* @param {Object} language definition
* @constructor
*/
var ToText = function() {
	function ToText(rrule, gettext, language, dateFormatter) {
		if (gettext === void 0) gettext = defaultGetText;
		if (language === void 0) language = ENGLISH;
		if (dateFormatter === void 0) dateFormatter = defaultDateFormatter;
		this.text = [];
		this.language = language || ENGLISH;
		this.gettext = gettext;
		this.dateFormatter = dateFormatter;
		this.rrule = rrule;
		this.options = rrule.options;
		this.origOptions = rrule.origOptions;
		if (this.origOptions.bymonthday) {
			var bymonthday = [].concat(this.options.bymonthday);
			var bynmonthday = [].concat(this.options.bynmonthday);
			bymonthday.sort(function(a, b) {
				return a - b;
			});
			bynmonthday.sort(function(a, b) {
				return b - a;
			});
			this.bymonthday = bymonthday.concat(bynmonthday);
			if (!this.bymonthday.length) this.bymonthday = null;
		}
		if (isPresent(this.origOptions.byweekday)) {
			var byweekday = !isArray(this.origOptions.byweekday) ? [this.origOptions.byweekday] : this.origOptions.byweekday;
			var days = String(byweekday);
			this.byweekday = {
				allWeeks: byweekday.filter(function(weekday) {
					return !weekday.n;
				}),
				someWeeks: byweekday.filter(function(weekday) {
					return Boolean(weekday.n);
				}),
				isWeekdays: days.indexOf("MO") !== -1 && days.indexOf("TU") !== -1 && days.indexOf("WE") !== -1 && days.indexOf("TH") !== -1 && days.indexOf("FR") !== -1 && days.indexOf("SA") === -1 && days.indexOf("SU") === -1,
				isEveryDay: days.indexOf("MO") !== -1 && days.indexOf("TU") !== -1 && days.indexOf("WE") !== -1 && days.indexOf("TH") !== -1 && days.indexOf("FR") !== -1 && days.indexOf("SA") !== -1 && days.indexOf("SU") !== -1
			};
			var sortWeekDays = function(a, b) {
				return a.weekday - b.weekday;
			};
			this.byweekday.allWeeks.sort(sortWeekDays);
			this.byweekday.someWeeks.sort(sortWeekDays);
			if (!this.byweekday.allWeeks.length) this.byweekday.allWeeks = null;
			if (!this.byweekday.someWeeks.length) this.byweekday.someWeeks = null;
		} else this.byweekday = null;
	}
	/**
	* Test whether the rrule can be fully converted to text.
	*
	* @param {RRule} rrule
	* @return {Boolean}
	*/
	ToText.isFullyConvertible = function(rrule) {
		var canConvert = true;
		if (!(rrule.options.freq in ToText.IMPLEMENTED)) return false;
		if (rrule.origOptions.until && rrule.origOptions.count) return false;
		for (var key in rrule.origOptions) {
			if (contains([
				"dtstart",
				"tzid",
				"wkst",
				"freq"
			], key)) return true;
			if (!contains(ToText.IMPLEMENTED[rrule.options.freq], key)) return false;
		}
		return canConvert;
	};
	ToText.prototype.isFullyConvertible = function() {
		return ToText.isFullyConvertible(this.rrule);
	};
	/**
	* Perform the conversion. Only some of the frequencies are supported.
	* If some of the rrule's options aren't supported, they'll
	* be omitted from the output an "(~ approximate)" will be appended.
	*
	* @return {*}
	*/
	ToText.prototype.toString = function() {
		var gettext = this.gettext;
		if (!(this.options.freq in ToText.IMPLEMENTED)) return gettext("RRule error: Unable to fully convert this rrule to text");
		this.text = [gettext("every")];
		this[RRule.FREQUENCIES[this.options.freq]]();
		if (this.options.until) {
			this.add(gettext("until"));
			var until = this.options.until;
			this.add(this.dateFormatter(until.getUTCFullYear(), this.language.monthNames[until.getUTCMonth()], until.getUTCDate()));
		} else if (this.options.count) this.add(gettext("for")).add(this.options.count.toString()).add(this.plural(this.options.count) ? gettext("times") : gettext("time"));
		if (!this.isFullyConvertible()) this.add(gettext("(~ approximate)"));
		return this.text.join("");
	};
	ToText.prototype.HOURLY = function() {
		var gettext = this.gettext;
		if (this.options.interval !== 1) this.add(this.options.interval.toString());
		this.add(this.plural(this.options.interval) ? gettext("hours") : gettext("hour"));
	};
	ToText.prototype.MINUTELY = function() {
		var gettext = this.gettext;
		if (this.options.interval !== 1) this.add(this.options.interval.toString());
		this.add(this.plural(this.options.interval) ? gettext("minutes") : gettext("minute"));
	};
	ToText.prototype.DAILY = function() {
		var gettext = this.gettext;
		if (this.options.interval !== 1) this.add(this.options.interval.toString());
		if (this.byweekday && this.byweekday.isWeekdays) this.add(this.plural(this.options.interval) ? gettext("weekdays") : gettext("weekday"));
		else this.add(this.plural(this.options.interval) ? gettext("days") : gettext("day"));
		if (this.origOptions.bymonth) {
			this.add(gettext("in"));
			this._bymonth();
		}
		if (this.bymonthday) this._bymonthday();
		else if (this.byweekday) this._byweekday();
		else if (this.origOptions.byhour) this._byhour();
	};
	ToText.prototype.WEEKLY = function() {
		var gettext = this.gettext;
		if (this.options.interval !== 1) this.add(this.options.interval.toString()).add(this.plural(this.options.interval) ? gettext("weeks") : gettext("week"));
		if (this.byweekday && this.byweekday.isWeekdays) {
			if (this.options.interval === 1) this.add(this.plural(this.options.interval) ? gettext("weekdays") : gettext("weekday"));
			else this.add(gettext("on")).add(gettext("weekdays"));
		} else if (this.byweekday && this.byweekday.isEveryDay) this.add(this.plural(this.options.interval) ? gettext("days") : gettext("day"));
		else {
			if (this.options.interval === 1) this.add(gettext("week"));
			if (this.origOptions.bymonth) {
				this.add(gettext("in"));
				this._bymonth();
			}
			if (this.bymonthday) this._bymonthday();
			else if (this.byweekday) this._byweekday();
			if (this.origOptions.byhour) this._byhour();
		}
	};
	ToText.prototype.MONTHLY = function() {
		var gettext = this.gettext;
		if (this.origOptions.bymonth) {
			if (this.options.interval !== 1) {
				this.add(this.options.interval.toString()).add(gettext("months"));
				if (this.plural(this.options.interval)) this.add(gettext("in"));
			}
			this._bymonth();
		} else {
			if (this.options.interval !== 1) this.add(this.options.interval.toString());
			this.add(this.plural(this.options.interval) ? gettext("months") : gettext("month"));
		}
		if (this.bymonthday) this._bymonthday();
		else if (this.byweekday && this.byweekday.isWeekdays) this.add(gettext("on")).add(gettext("weekdays"));
		else if (this.byweekday) this._byweekday();
	};
	ToText.prototype.YEARLY = function() {
		var gettext = this.gettext;
		if (this.origOptions.bymonth) {
			if (this.options.interval !== 1) {
				this.add(this.options.interval.toString());
				this.add(gettext("years"));
			}
			this._bymonth();
		} else {
			if (this.options.interval !== 1) this.add(this.options.interval.toString());
			this.add(this.plural(this.options.interval) ? gettext("years") : gettext("year"));
		}
		if (this.bymonthday) this._bymonthday();
		else if (this.byweekday) this._byweekday();
		if (this.options.byyearday) this.add(gettext("on the")).add(this.list(this.options.byyearday, this.nth, gettext("and"))).add(gettext("day"));
		if (this.options.byweekno) this.add(gettext("in")).add(this.plural(this.options.byweekno.length) ? gettext("weeks") : gettext("week")).add(this.list(this.options.byweekno, void 0, gettext("and")));
	};
	ToText.prototype._bymonthday = function() {
		var gettext = this.gettext;
		if (this.byweekday && this.byweekday.allWeeks) this.add(gettext("on")).add(this.list(this.byweekday.allWeeks, this.weekdaytext, gettext("or"))).add(gettext("the")).add(this.list(this.bymonthday, this.nth, gettext("or")));
		else this.add(gettext("on the")).add(this.list(this.bymonthday, this.nth, gettext("and")));
	};
	ToText.prototype._byweekday = function() {
		var gettext = this.gettext;
		if (this.byweekday.allWeeks && !this.byweekday.isWeekdays) this.add(gettext("on")).add(this.list(this.byweekday.allWeeks, this.weekdaytext));
		if (this.byweekday.someWeeks) {
			if (this.byweekday.allWeeks) this.add(gettext("and"));
			this.add(gettext("on the")).add(this.list(this.byweekday.someWeeks, this.weekdaytext, gettext("and")));
		}
	};
	ToText.prototype._byhour = function() {
		var gettext = this.gettext;
		this.add(gettext("at")).add(this.list(this.origOptions.byhour, void 0, gettext("and")));
	};
	ToText.prototype._bymonth = function() {
		this.add(this.list(this.options.bymonth, this.monthtext, this.gettext("and")));
	};
	ToText.prototype.nth = function(n) {
		n = parseInt(n.toString(), 10);
		var nth;
		var gettext = this.gettext;
		if (n === -1) return gettext("last");
		var npos = Math.abs(n);
		switch (npos) {
			case 1:
			case 21:
			case 31:
				nth = npos + gettext("st");
				break;
			case 2:
			case 22:
				nth = npos + gettext("nd");
				break;
			case 3:
			case 23:
				nth = npos + gettext("rd");
				break;
			default: nth = npos + gettext("th");
		}
		return n < 0 ? nth + " " + gettext("last") : nth;
	};
	ToText.prototype.monthtext = function(m) {
		return this.language.monthNames[m - 1];
	};
	ToText.prototype.weekdaytext = function(wday) {
		var weekday = isNumber(wday) ? (wday + 1) % 7 : wday.getJsWeekday();
		return (wday.n ? this.nth(wday.n) + " " : "") + this.language.dayNames[weekday];
	};
	ToText.prototype.plural = function(n) {
		return n % 100 !== 1;
	};
	ToText.prototype.add = function(s) {
		this.text.push(" ");
		this.text.push(s);
		return this;
	};
	ToText.prototype.list = function(arr, callback, finalDelim, delim) {
		var _this = this;
		if (delim === void 0) delim = ",";
		if (!isArray(arr)) arr = [arr];
		var delimJoin = function(array, delimiter, finalDelimiter) {
			var list = "";
			for (var i = 0; i < array.length; i++) {
				if (i !== 0) {
					if (i === array.length - 1) list += " " + finalDelimiter + " ";
					else list += delimiter + " ";
				}
				list += array[i];
			}
			return list;
		};
		callback = callback || function(o) {
			return o.toString();
		};
		var realCallback = function(arg) {
			return callback && callback.call(_this, arg);
		};
		if (finalDelim) return delimJoin(arr.map(realCallback), delim, finalDelim);
		else return arr.map(realCallback).join(delim + " ");
	};
	return ToText;
}();
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/nlp/parsetext.js
var Parser = function() {
	function Parser(rules) {
		this.done = true;
		this.rules = rules;
	}
	Parser.prototype.start = function(text) {
		this.text = text;
		this.done = false;
		return this.nextSymbol();
	};
	Parser.prototype.isDone = function() {
		return this.done && this.symbol === null;
	};
	Parser.prototype.nextSymbol = function() {
		var best;
		var bestSymbol;
		this.symbol = null;
		this.value = null;
		do {
			if (this.done) return false;
			var rule = void 0;
			best = null;
			for (var name_1 in this.rules) {
				rule = this.rules[name_1];
				var match = rule.exec(this.text);
				if (match) {
					if (best === null || match[0].length > best[0].length) {
						best = match;
						bestSymbol = name_1;
					}
				}
			}
			if (best != null) {
				this.text = this.text.substr(best[0].length);
				if (this.text === "") this.done = true;
			}
			if (best == null) {
				this.done = true;
				this.symbol = null;
				this.value = null;
				return;
			}
		} while (bestSymbol === "SKIP");
		this.symbol = bestSymbol;
		this.value = best;
		return true;
	};
	Parser.prototype.accept = function(name) {
		if (this.symbol === name) {
			if (this.value) {
				var v = this.value;
				this.nextSymbol();
				return v;
			}
			this.nextSymbol();
			return true;
		}
		return false;
	};
	Parser.prototype.acceptNumber = function() {
		return this.accept("number");
	};
	Parser.prototype.expect = function(name) {
		if (this.accept(name)) return true;
		throw new Error("expected " + name + " but found " + this.symbol);
	};
	return Parser;
}();
function parseText(text, language) {
	if (language === void 0) language = ENGLISH;
	var options = {};
	var ttr = new Parser(language.tokens);
	if (!ttr.start(text)) return null;
	S();
	return options;
	function S() {
		ttr.expect("every");
		var n = ttr.acceptNumber();
		if (n) options.interval = parseInt(n[0], 10);
		if (ttr.isDone()) throw new Error("Unexpected end");
		switch (ttr.symbol) {
			case "day(s)":
				options.freq = RRule.DAILY;
				if (ttr.nextSymbol()) {
					AT();
					F();
				}
				break;
			case "weekday(s)":
				options.freq = RRule.WEEKLY;
				options.byweekday = [
					RRule.MO,
					RRule.TU,
					RRule.WE,
					RRule.TH,
					RRule.FR
				];
				ttr.nextSymbol();
				AT();
				F();
				break;
			case "week(s)":
				options.freq = RRule.WEEKLY;
				if (ttr.nextSymbol()) {
					ON();
					AT();
					F();
				}
				break;
			case "hour(s)":
				options.freq = RRule.HOURLY;
				if (ttr.nextSymbol()) {
					ON();
					F();
				}
				break;
			case "minute(s)":
				options.freq = RRule.MINUTELY;
				if (ttr.nextSymbol()) {
					ON();
					F();
				}
				break;
			case "month(s)":
				options.freq = RRule.MONTHLY;
				if (ttr.nextSymbol()) {
					ON();
					F();
				}
				break;
			case "year(s)":
				options.freq = RRule.YEARLY;
				if (ttr.nextSymbol()) {
					ON();
					F();
				}
				break;
			case "monday":
			case "tuesday":
			case "wednesday":
			case "thursday":
			case "friday":
			case "saturday":
			case "sunday":
				options.freq = RRule.WEEKLY;
				options.byweekday = [RRule[ttr.symbol.substr(0, 2).toUpperCase()]];
				if (!ttr.nextSymbol()) return;
				while (ttr.accept("comma")) {
					if (ttr.isDone()) throw new Error("Unexpected end");
					var wkd = decodeWKD();
					if (!wkd) throw new Error("Unexpected symbol " + ttr.symbol + ", expected weekday");
					options.byweekday.push(RRule[wkd]);
					ttr.nextSymbol();
				}
				AT();
				MDAYs();
				F();
				break;
			case "january":
			case "february":
			case "march":
			case "april":
			case "may":
			case "june":
			case "july":
			case "august":
			case "september":
			case "october":
			case "november":
			case "december":
				options.freq = RRule.YEARLY;
				options.bymonth = [decodeM()];
				if (!ttr.nextSymbol()) return;
				while (ttr.accept("comma")) {
					if (ttr.isDone()) throw new Error("Unexpected end");
					var m = decodeM();
					if (!m) throw new Error("Unexpected symbol " + ttr.symbol + ", expected month");
					options.bymonth.push(m);
					ttr.nextSymbol();
				}
				ON();
				F();
				break;
			default: throw new Error("Unknown symbol");
		}
	}
	function ON() {
		var on = ttr.accept("on");
		var the = ttr.accept("the");
		if (!(on || the)) return;
		do {
			var nth = decodeNTH();
			var wkd = decodeWKD();
			var m = decodeM();
			if (nth) {
				if (wkd) {
					ttr.nextSymbol();
					if (!options.byweekday) options.byweekday = [];
					options.byweekday.push(RRule[wkd].nth(nth));
				} else {
					if (!options.bymonthday) options.bymonthday = [];
					options.bymonthday.push(nth);
					ttr.accept("day(s)");
				}
			} else if (wkd) {
				ttr.nextSymbol();
				if (!options.byweekday) options.byweekday = [];
				options.byweekday.push(RRule[wkd]);
			} else if (ttr.symbol === "weekday(s)") {
				ttr.nextSymbol();
				if (!options.byweekday) options.byweekday = [
					RRule.MO,
					RRule.TU,
					RRule.WE,
					RRule.TH,
					RRule.FR
				];
			} else if (ttr.symbol === "week(s)") {
				ttr.nextSymbol();
				var n = ttr.acceptNumber();
				if (!n) throw new Error("Unexpected symbol " + ttr.symbol + ", expected week number");
				options.byweekno = [parseInt(n[0], 10)];
				while (ttr.accept("comma")) {
					n = ttr.acceptNumber();
					if (!n) throw new Error("Unexpected symbol " + ttr.symbol + "; expected monthday");
					options.byweekno.push(parseInt(n[0], 10));
				}
			} else if (m) {
				ttr.nextSymbol();
				if (!options.bymonth) options.bymonth = [];
				options.bymonth.push(m);
			} else return;
		} while (ttr.accept("comma") || ttr.accept("the") || ttr.accept("on"));
	}
	function AT() {
		if (!ttr.accept("at")) return;
		do {
			var n = ttr.acceptNumber();
			if (!n) throw new Error("Unexpected symbol " + ttr.symbol + ", expected hour");
			options.byhour = [parseInt(n[0], 10)];
			while (ttr.accept("comma")) {
				n = ttr.acceptNumber();
				if (!n) throw new Error("Unexpected symbol " + ttr.symbol + "; expected hour");
				options.byhour.push(parseInt(n[0], 10));
			}
		} while (ttr.accept("comma") || ttr.accept("at"));
	}
	function decodeM() {
		switch (ttr.symbol) {
			case "january": return 1;
			case "february": return 2;
			case "march": return 3;
			case "april": return 4;
			case "may": return 5;
			case "june": return 6;
			case "july": return 7;
			case "august": return 8;
			case "september": return 9;
			case "october": return 10;
			case "november": return 11;
			case "december": return 12;
			default: return false;
		}
	}
	function decodeWKD() {
		switch (ttr.symbol) {
			case "monday":
			case "tuesday":
			case "wednesday":
			case "thursday":
			case "friday":
			case "saturday":
			case "sunday": return ttr.symbol.substr(0, 2).toUpperCase();
			default: return false;
		}
	}
	function decodeNTH() {
		switch (ttr.symbol) {
			case "last":
				ttr.nextSymbol();
				return -1;
			case "first":
				ttr.nextSymbol();
				return 1;
			case "second":
				ttr.nextSymbol();
				return ttr.accept("last") ? -2 : 2;
			case "third":
				ttr.nextSymbol();
				return ttr.accept("last") ? -3 : 3;
			case "nth":
				var v = parseInt(ttr.value[1], 10);
				if (v < -366 || v > 366) throw new Error("Nth out of range: " + v);
				ttr.nextSymbol();
				return ttr.accept("last") ? -v : v;
			default: return false;
		}
	}
	function MDAYs() {
		ttr.accept("on");
		ttr.accept("the");
		var nth = decodeNTH();
		if (!nth) return;
		options.bymonthday = [nth];
		ttr.nextSymbol();
		while (ttr.accept("comma")) {
			nth = decodeNTH();
			if (!nth) throw new Error("Unexpected symbol " + ttr.symbol + "; expected monthday");
			options.bymonthday.push(nth);
			ttr.nextSymbol();
		}
	}
	function F() {
		if (ttr.symbol === "until") {
			var date = Date.parse(ttr.text);
			if (!date) throw new Error("Cannot parse until date:" + ttr.text);
			options.until = new Date(date);
		} else if (ttr.accept("for")) {
			options.count = parseInt(ttr.value[0], 10);
			ttr.expect("number");
		}
	}
}
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/types.js
var Frequency;
(function(Frequency) {
	Frequency[Frequency["YEARLY"] = 0] = "YEARLY";
	Frequency[Frequency["MONTHLY"] = 1] = "MONTHLY";
	Frequency[Frequency["WEEKLY"] = 2] = "WEEKLY";
	Frequency[Frequency["DAILY"] = 3] = "DAILY";
	Frequency[Frequency["HOURLY"] = 4] = "HOURLY";
	Frequency[Frequency["MINUTELY"] = 5] = "MINUTELY";
	Frequency[Frequency["SECONDLY"] = 6] = "SECONDLY";
})(Frequency || (Frequency = {}));
function freqIsDailyOrGreater(freq) {
	return freq < Frequency.HOURLY;
}
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/nlp/index.js
/**
*
* Implementation of RRule.fromText() and RRule::toText().
*
*
* On the client side, this file needs to be included
* when those functions are used.
*
*/
/**
* Will be able to convert some of the below described rules from
* text format to a rule object.
*
*
* RULES
*
* Every ([n])
* day(s)
* | [weekday], ..., (and) [weekday]
* | weekday(s)
* | week(s)
* | month(s)
* | [month], ..., (and) [month]
* | year(s)
*
*
* Plus 0, 1, or multiple of these:
*
* on [weekday], ..., (or) [weekday] the [monthday], [monthday], ... (or) [monthday]
*
* on [weekday], ..., (and) [weekday]
*
* on the [monthday], [monthday], ... (and) [monthday] (day of the month)
*
* on the [nth-weekday], ..., (and) [nth-weekday] (of the month/year)
*
*
* Plus 0 or 1 of these:
*
* for [n] time(s)
*
* until [date]
*
* Plus (.)
*
*
* Definitely no supported for parsing:
*
* (for year):
* in week(s) [n], ..., (and) [n]
*
* on the [yearday], ..., (and) [n] day of the year
* on day [yearday], ..., (and) [n]
*
*
* NON-TERMINALS
*
* [n]: 1, 2 ..., one, two, three ..
* [month]: January, February, March, April, May, ... December
* [weekday]: Monday, ... Sunday
* [nth-weekday]: first [weekday], 2nd [weekday], ... last [weekday], ...
* [monthday]: first, 1., 2., 1st, 2nd, second, ... 31st, last day, 2nd last day, ..
* [date]:
* - [month] (0-31(,) ([year])),
* - (the) 0-31.(1-12.([year])),
* - (the) 0-31/(1-12/([year])),
* - [weekday]
*
* [year]: 0000, 0001, ... 01, 02, ..
*
* Definitely not supported for parsing:
*
* [yearday]: first, 1., 2., 1st, 2nd, second, ... 366th, last day, 2nd last day, ..
*
* @param {String} text
* @return {Object, Boolean} the rule, or null.
*/
var fromText = function(text, language) {
	if (language === void 0) language = ENGLISH;
	return new RRule(parseText(text, language) || void 0);
};
var common = [
	"count",
	"until",
	"interval",
	"byweekday",
	"bymonthday",
	"bymonth"
];
ToText.IMPLEMENTED = [];
ToText.IMPLEMENTED[Frequency.HOURLY] = common;
ToText.IMPLEMENTED[Frequency.MINUTELY] = common;
ToText.IMPLEMENTED[Frequency.DAILY] = ["byhour"].concat(common);
ToText.IMPLEMENTED[Frequency.WEEKLY] = common;
ToText.IMPLEMENTED[Frequency.MONTHLY] = common;
ToText.IMPLEMENTED[Frequency.YEARLY] = ["byweekno", "byyearday"].concat(common);
var toText = function(rrule, gettext, language, dateFormatter) {
	return new ToText(rrule, gettext, language, dateFormatter).toString();
};
var isFullyConvertible = ToText.isFullyConvertible;
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/datetime.js
var Time = function() {
	function Time(hour, minute, second, millisecond) {
		this.hour = hour;
		this.minute = minute;
		this.second = second;
		this.millisecond = millisecond || 0;
	}
	Time.prototype.getHours = function() {
		return this.hour;
	};
	Time.prototype.getMinutes = function() {
		return this.minute;
	};
	Time.prototype.getSeconds = function() {
		return this.second;
	};
	Time.prototype.getMilliseconds = function() {
		return this.millisecond;
	};
	Time.prototype.getTime = function() {
		return (this.hour * 60 * 60 + this.minute * 60 + this.second) * 1e3 + this.millisecond;
	};
	return Time;
}();
var DateTime = function(_super) {
	__extends(DateTime, _super);
	function DateTime(year, month, day, hour, minute, second, millisecond) {
		var _this = _super.call(this, hour, minute, second, millisecond) || this;
		_this.year = year;
		_this.month = month;
		_this.day = day;
		return _this;
	}
	DateTime.fromDate = function(date) {
		return new this(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(), date.getUTCHours(), date.getUTCMinutes(), date.getUTCSeconds(), date.valueOf() % 1e3);
	};
	DateTime.prototype.getWeekday = function() {
		return getWeekday(new Date(this.getTime()));
	};
	DateTime.prototype.getTime = function() {
		return new Date(Date.UTC(this.year, this.month - 1, this.day, this.hour, this.minute, this.second, this.millisecond)).getTime();
	};
	DateTime.prototype.getDay = function() {
		return this.day;
	};
	DateTime.prototype.getMonth = function() {
		return this.month;
	};
	DateTime.prototype.getYear = function() {
		return this.year;
	};
	DateTime.prototype.addYears = function(years) {
		this.year += years;
	};
	DateTime.prototype.addMonths = function(months) {
		this.month += months;
		if (this.month > 12) {
			var yearDiv = Math.floor(this.month / 12);
			var monthMod = pymod(this.month, 12);
			this.month = monthMod;
			this.year += yearDiv;
			if (this.month === 0) {
				this.month = 12;
				--this.year;
			}
		}
	};
	DateTime.prototype.addWeekly = function(days, wkst) {
		if (wkst > this.getWeekday()) this.day += -(this.getWeekday() + 1 + (6 - wkst)) + days * 7;
		else this.day += -(this.getWeekday() - wkst) + days * 7;
		this.fixDay();
	};
	DateTime.prototype.addDaily = function(days) {
		this.day += days;
		this.fixDay();
	};
	DateTime.prototype.addHours = function(hours, filtered, byhour) {
		if (filtered) this.hour += Math.floor((23 - this.hour) / hours) * hours;
		for (;;) {
			this.hour += hours;
			var _a = divmod(this.hour, 24), dayDiv = _a.div, hourMod = _a.mod;
			if (dayDiv) {
				this.hour = hourMod;
				this.addDaily(dayDiv);
			}
			if (empty(byhour) || includes(byhour, this.hour)) break;
		}
	};
	DateTime.prototype.addMinutes = function(minutes, filtered, byhour, byminute) {
		if (filtered) this.minute += Math.floor((1439 - (this.hour * 60 + this.minute)) / minutes) * minutes;
		for (;;) {
			this.minute += minutes;
			var _a = divmod(this.minute, 60), hourDiv = _a.div, minuteMod = _a.mod;
			if (hourDiv) {
				this.minute = minuteMod;
				this.addHours(hourDiv, false, byhour);
			}
			if ((empty(byhour) || includes(byhour, this.hour)) && (empty(byminute) || includes(byminute, this.minute))) break;
		}
	};
	DateTime.prototype.addSeconds = function(seconds, filtered, byhour, byminute, bysecond) {
		if (filtered) this.second += Math.floor((86399 - (this.hour * 3600 + this.minute * 60 + this.second)) / seconds) * seconds;
		for (;;) {
			this.second += seconds;
			var _a = divmod(this.second, 60), minuteDiv = _a.div, secondMod = _a.mod;
			if (minuteDiv) {
				this.second = secondMod;
				this.addMinutes(minuteDiv, false, byhour, byminute);
			}
			if ((empty(byhour) || includes(byhour, this.hour)) && (empty(byminute) || includes(byminute, this.minute)) && (empty(bysecond) || includes(bysecond, this.second))) break;
		}
	};
	DateTime.prototype.fixDay = function() {
		if (this.day <= 28) return;
		var daysinmonth = monthRange(this.year, this.month - 1)[1];
		if (this.day <= daysinmonth) return;
		while (this.day > daysinmonth) {
			this.day -= daysinmonth;
			++this.month;
			if (this.month === 13) {
				this.month = 1;
				++this.year;
				if (this.year > 9999) return;
			}
			daysinmonth = monthRange(this.year, this.month - 1)[1];
		}
	};
	DateTime.prototype.add = function(options, filtered) {
		var freq = options.freq, interval = options.interval, wkst = options.wkst, byhour = options.byhour, byminute = options.byminute, bysecond = options.bysecond;
		switch (freq) {
			case Frequency.YEARLY: return this.addYears(interval);
			case Frequency.MONTHLY: return this.addMonths(interval);
			case Frequency.WEEKLY: return this.addWeekly(interval, wkst);
			case Frequency.DAILY: return this.addDaily(interval);
			case Frequency.HOURLY: return this.addHours(interval, filtered, byhour);
			case Frequency.MINUTELY: return this.addMinutes(interval, filtered, byhour, byminute);
			case Frequency.SECONDLY: return this.addSeconds(interval, filtered, byhour, byminute, bysecond);
		}
	};
	return DateTime;
}(Time);
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/parseoptions.js
function initializeOptions$1(options) {
	var invalid = [];
	var keys = Object.keys(options);
	for (var _i = 0, keys_1 = keys; _i < keys_1.length; _i++) {
		var key = keys_1[_i];
		if (!includes(defaultKeys, key)) invalid.push(key);
		if (isDate(options[key]) && !isValidDate(options[key])) invalid.push(key);
	}
	if (invalid.length) throw new Error("Invalid options: " + invalid.join(", "));
	return __assign({}, options);
}
function parseOptions(options) {
	var opts = __assign(__assign({}, DEFAULT_OPTIONS$1), initializeOptions$1(options));
	if (isPresent(opts.byeaster)) opts.freq = RRule.YEARLY;
	if (!(isPresent(opts.freq) && RRule.FREQUENCIES[opts.freq])) throw new Error("Invalid frequency: ".concat(opts.freq, " ").concat(options.freq));
	if (!opts.dtstart) opts.dtstart = new Date((/* @__PURE__ */ new Date()).setMilliseconds(0));
	if (!isPresent(opts.wkst)) opts.wkst = RRule.MO.weekday;
	else if (isNumber(opts.wkst)) {} else opts.wkst = opts.wkst.weekday;
	if (isPresent(opts.bysetpos)) {
		if (isNumber(opts.bysetpos)) opts.bysetpos = [opts.bysetpos];
		for (var i = 0; i < opts.bysetpos.length; i++) {
			var v = opts.bysetpos[i];
			if (v === 0 || !(v >= -366 && v <= 366)) throw new Error("bysetpos must be between 1 and 366, or between -366 and -1");
		}
	}
	if (!(Boolean(opts.byweekno) || notEmpty(opts.byweekno) || notEmpty(opts.byyearday) || Boolean(opts.bymonthday) || notEmpty(opts.bymonthday) || isPresent(opts.byweekday) || isPresent(opts.byeaster))) switch (opts.freq) {
		case RRule.YEARLY:
			if (!opts.bymonth) opts.bymonth = opts.dtstart.getUTCMonth() + 1;
			opts.bymonthday = opts.dtstart.getUTCDate();
			break;
		case RRule.MONTHLY:
			opts.bymonthday = opts.dtstart.getUTCDate();
			break;
		case RRule.WEEKLY: opts.byweekday = [getWeekday(opts.dtstart)];
	}
	if (isPresent(opts.bymonth) && !isArray(opts.bymonth)) opts.bymonth = [opts.bymonth];
	if (isPresent(opts.byyearday) && !isArray(opts.byyearday) && isNumber(opts.byyearday)) opts.byyearday = [opts.byyearday];
	if (!isPresent(opts.bymonthday)) {
		opts.bymonthday = [];
		opts.bynmonthday = [];
	} else if (isArray(opts.bymonthday)) {
		var bymonthday = [];
		var bynmonthday = [];
		for (var i = 0; i < opts.bymonthday.length; i++) {
			var v = opts.bymonthday[i];
			if (v > 0) bymonthday.push(v);
			else if (v < 0) bynmonthday.push(v);
		}
		opts.bymonthday = bymonthday;
		opts.bynmonthday = bynmonthday;
	} else if (opts.bymonthday < 0) {
		opts.bynmonthday = [opts.bymonthday];
		opts.bymonthday = [];
	} else {
		opts.bynmonthday = [];
		opts.bymonthday = [opts.bymonthday];
	}
	if (isPresent(opts.byweekno) && !isArray(opts.byweekno)) opts.byweekno = [opts.byweekno];
	if (!isPresent(opts.byweekday)) opts.bynweekday = null;
	else if (isNumber(opts.byweekday)) {
		opts.byweekday = [opts.byweekday];
		opts.bynweekday = null;
	} else if (isWeekdayStr(opts.byweekday)) {
		opts.byweekday = [Weekday.fromStr(opts.byweekday).weekday];
		opts.bynweekday = null;
	} else if (opts.byweekday instanceof Weekday) {
		if (!opts.byweekday.n || opts.freq > RRule.MONTHLY) {
			opts.byweekday = [opts.byweekday.weekday];
			opts.bynweekday = null;
		} else {
			opts.bynweekday = [[opts.byweekday.weekday, opts.byweekday.n]];
			opts.byweekday = null;
		}
	} else {
		var byweekday = [];
		var bynweekday = [];
		for (var i = 0; i < opts.byweekday.length; i++) {
			var wday = opts.byweekday[i];
			if (isNumber(wday)) {
				byweekday.push(wday);
				continue;
			} else if (isWeekdayStr(wday)) {
				byweekday.push(Weekday.fromStr(wday).weekday);
				continue;
			}
			if (!wday.n || opts.freq > RRule.MONTHLY) byweekday.push(wday.weekday);
			else bynweekday.push([wday.weekday, wday.n]);
		}
		opts.byweekday = notEmpty(byweekday) ? byweekday : null;
		opts.bynweekday = notEmpty(bynweekday) ? bynweekday : null;
	}
	if (!isPresent(opts.byhour)) opts.byhour = opts.freq < RRule.HOURLY ? [opts.dtstart.getUTCHours()] : null;
	else if (isNumber(opts.byhour)) opts.byhour = [opts.byhour];
	if (!isPresent(opts.byminute)) opts.byminute = opts.freq < RRule.MINUTELY ? [opts.dtstart.getUTCMinutes()] : null;
	else if (isNumber(opts.byminute)) opts.byminute = [opts.byminute];
	if (!isPresent(opts.bysecond)) opts.bysecond = opts.freq < RRule.SECONDLY ? [opts.dtstart.getUTCSeconds()] : null;
	else if (isNumber(opts.bysecond)) opts.bysecond = [opts.bysecond];
	return { parsedOptions: opts };
}
function buildTimeset(opts) {
	var millisecondModulo = opts.dtstart.getTime() % 1e3;
	if (!freqIsDailyOrGreater(opts.freq)) return [];
	var timeset = [];
	opts.byhour.forEach(function(hour) {
		opts.byminute.forEach(function(minute) {
			opts.bysecond.forEach(function(second) {
				timeset.push(new Time(hour, minute, second, millisecondModulo));
			});
		});
	});
	return timeset;
}
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/parsestring.js
function parseString(rfcString) {
	var options = rfcString.split("\n").map(parseLine).filter(function(x) {
		return x !== null;
	});
	return __assign(__assign({}, options[0]), options[1]);
}
function parseDtstart(line) {
	var options = {};
	var dtstartWithZone = /DTSTART(?:;TZID=([^:=]+?))?(?::|=)([^;\s]+)/i.exec(line);
	if (!dtstartWithZone) return options;
	var tzid = dtstartWithZone[1], dtstart = dtstartWithZone[2];
	if (tzid) options.tzid = tzid;
	options.dtstart = untilStringToDate(dtstart);
	return options;
}
function parseLine(rfcString) {
	rfcString = rfcString.replace(/^\s+|\s+$/, "");
	if (!rfcString.length) return null;
	var header = /^([A-Z]+?)[:;]/.exec(rfcString.toUpperCase());
	if (!header) return parseRrule(rfcString);
	var key = header[1];
	switch (key.toUpperCase()) {
		case "RRULE":
		case "EXRULE": return parseRrule(rfcString);
		case "DTSTART": return parseDtstart(rfcString);
		default: throw new Error("Unsupported RFC prop ".concat(key, " in ").concat(rfcString));
	}
}
function parseRrule(line) {
	var options = parseDtstart(line.replace(/^RRULE:/i, ""));
	line.replace(/^(?:RRULE|EXRULE):/i, "").split(";").forEach(function(attr) {
		var _a = attr.split("="), key = _a[0], value = _a[1];
		switch (key.toUpperCase()) {
			case "FREQ":
				options.freq = Frequency[value.toUpperCase()];
				break;
			case "WKST":
				options.wkst = Days[value.toUpperCase()];
				break;
			case "COUNT":
			case "INTERVAL":
			case "BYSETPOS":
			case "BYMONTH":
			case "BYMONTHDAY":
			case "BYYEARDAY":
			case "BYWEEKNO":
			case "BYHOUR":
			case "BYMINUTE":
			case "BYSECOND":
				var num = parseNumber(value);
				var optionKey = key.toLowerCase();
				options[optionKey] = num;
				break;
			case "BYWEEKDAY":
			case "BYDAY":
				options.byweekday = parseWeekday(value);
				break;
			case "DTSTART":
			case "TZID":
				var dtstart = parseDtstart(line);
				options.tzid = dtstart.tzid;
				options.dtstart = dtstart.dtstart;
				break;
			case "UNTIL":
				options.until = untilStringToDate(value);
				break;
			case "BYEASTER":
				options.byeaster = Number(value);
				break;
			default: throw new Error("Unknown RRULE property '" + key + "'");
		}
	});
	return options;
}
function parseNumber(value) {
	if (value.indexOf(",") !== -1) return value.split(",").map(parseIndividualNumber);
	return parseIndividualNumber(value);
}
function parseIndividualNumber(value) {
	if (/^[+-]?\d+$/.test(value)) return Number(value);
	return value;
}
function parseWeekday(value) {
	return value.split(",").map(function(day) {
		if (day.length === 2) return Days[day];
		var parts = day.match(/^([+-]?\d{1,2})([A-Z]{2})$/);
		if (!parts || parts.length < 3) throw new SyntaxError("Invalid weekday string: ".concat(day));
		var n = Number(parts[1]);
		return new Weekday(Days[parts[2]].weekday, n);
	});
}
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/datewithzone.js
var DateWithZone = function() {
	function DateWithZone(date, tzid) {
		if (isNaN(date.getTime())) throw new RangeError("Invalid date passed to DateWithZone");
		this.date = date;
		this.tzid = tzid;
	}
	Object.defineProperty(DateWithZone.prototype, "isUTC", {
		get: function() {
			return !this.tzid || this.tzid.toUpperCase() === "UTC";
		},
		enumerable: false,
		configurable: true
	});
	DateWithZone.prototype.toString = function() {
		var datestr = timeToUntilString(this.date.getTime(), this.isUTC);
		if (!this.isUTC) return ";TZID=".concat(this.tzid, ":").concat(datestr);
		return ":".concat(datestr);
	};
	DateWithZone.prototype.getTime = function() {
		return this.date.getTime();
	};
	DateWithZone.prototype.rezonedDate = function() {
		if (this.isUTC) return this.date;
		return dateInTimeZone(this.date, this.tzid);
	};
	return DateWithZone;
}();
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/optionstostring.js
function optionsToString(options) {
	var rrule = [];
	var dtstart = "";
	var keys = Object.keys(options);
	var defaultKeys = Object.keys(DEFAULT_OPTIONS$1);
	for (var i = 0; i < keys.length; i++) {
		if (keys[i] === "tzid") continue;
		if (!includes(defaultKeys, keys[i])) continue;
		var key = keys[i].toUpperCase();
		var value = options[keys[i]];
		var outValue = "";
		if (!isPresent(value) || isArray(value) && !value.length) continue;
		switch (key) {
			case "FREQ":
				outValue = RRule.FREQUENCIES[options.freq];
				break;
			case "WKST":
				if (isNumber(value)) outValue = new Weekday(value).toString();
				else outValue = value.toString();
				break;
			case "BYWEEKDAY":
				key = "BYDAY";
				outValue = toArray(value).map(function(wday) {
					if (wday instanceof Weekday) return wday;
					if (isArray(wday)) return new Weekday(wday[0], wday[1]);
					return new Weekday(wday);
				}).toString();
				break;
			case "DTSTART":
				dtstart = buildDtstart(value, options.tzid);
				break;
			case "UNTIL":
				outValue = timeToUntilString(value, !options.tzid);
				break;
			default: if (isArray(value)) {
				var strValues = [];
				for (var j = 0; j < value.length; j++) strValues[j] = String(value[j]);
				outValue = strValues.toString();
			} else outValue = String(value);
		}
		if (outValue) rrule.push([key, outValue]);
	}
	var rules = rrule.map(function(_a) {
		var key = _a[0], value = _a[1];
		return "".concat(key, "=").concat(value.toString());
	}).join(";");
	var ruleString = "";
	if (rules !== "") ruleString = "RRULE:".concat(rules);
	return [dtstart, ruleString].filter(function(x) {
		return !!x;
	}).join("\n");
}
function buildDtstart(dtstart, tzid) {
	if (!dtstart) return "";
	return "DTSTART" + new DateWithZone(new Date(dtstart), tzid).toString();
}
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/cache.js
function argsMatch(left, right) {
	if (Array.isArray(left)) {
		if (!Array.isArray(right)) return false;
		if (left.length !== right.length) return false;
		return left.every(function(date, i) {
			return date.getTime() === right[i].getTime();
		});
	}
	if (left instanceof Date) return right instanceof Date && left.getTime() === right.getTime();
	return left === right;
}
var Cache = function() {
	function Cache() {
		this.all = false;
		this.before = [];
		this.after = [];
		this.between = [];
	}
	/**
	* @param {String} what - all/before/after/between
	* @param {Array,Date} value - an array of dates, one date, or null
	* @param {Object?} args - _iter arguments
	*/
	Cache.prototype._cacheAdd = function(what, value, args) {
		if (value) value = value instanceof Date ? clone(value) : cloneDates(value);
		if (what === "all") this.all = value;
		else {
			args._value = value;
			this[what].push(args);
		}
	};
	/**
	* @return false - not in the cache
	* @return null  - cached, but zero occurrences (before/after)
	* @return Date  - cached (before/after)
	* @return []    - cached, but zero occurrences (all/between)
	* @return [Date1, DateN] - cached (all/between)
	*/
	Cache.prototype._cacheGet = function(what, args) {
		var cached = false;
		var argsKeys = args ? Object.keys(args) : [];
		var findCacheDiff = function(item) {
			for (var i = 0; i < argsKeys.length; i++) {
				var key = argsKeys[i];
				if (!argsMatch(args[key], item[key])) return true;
			}
			return false;
		};
		var cachedObject = this[what];
		if (what === "all") cached = this.all;
		else if (isArray(cachedObject)) for (var i = 0; i < cachedObject.length; i++) {
			var item = cachedObject[i];
			if (argsKeys.length && findCacheDiff(item)) continue;
			cached = item._value;
			break;
		}
		if (!cached && this.all) {
			var iterResult = new IterResult(what, args);
			for (var i = 0; i < this.all.length; i++) if (!iterResult.accept(this.all[i])) break;
			cached = iterResult.getValue();
			this._cacheAdd(what, cached, args);
		}
		return isArray(cached) ? cloneDates(cached) : cached instanceof Date ? clone(cached) : cached;
	};
	return Cache;
}();
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/masks.js
var M365MASK = __spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray([], repeat(1, 31), true), repeat(2, 28), true), repeat(3, 31), true), repeat(4, 30), true), repeat(5, 31), true), repeat(6, 30), true), repeat(7, 31), true), repeat(8, 31), true), repeat(9, 30), true), repeat(10, 31), true), repeat(11, 30), true), repeat(12, 31), true), repeat(1, 7), true);
var M366MASK = __spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray([], repeat(1, 31), true), repeat(2, 29), true), repeat(3, 31), true), repeat(4, 30), true), repeat(5, 31), true), repeat(6, 30), true), repeat(7, 31), true), repeat(8, 31), true), repeat(9, 30), true), repeat(10, 31), true), repeat(11, 30), true), repeat(12, 31), true), repeat(1, 7), true);
var M28 = range(1, 29);
var M29 = range(1, 30);
var M30 = range(1, 31);
var M31 = range(1, 32);
var MDAY366MASK = __spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray([], M31, true), M29, true), M31, true), M30, true), M31, true), M30, true), M31, true), M31, true), M30, true), M31, true), M30, true), M31, true), M31.slice(0, 7), true);
var MDAY365MASK = __spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray([], M31, true), M28, true), M31, true), M30, true), M31, true), M30, true), M31, true), M31, true), M30, true), M31, true), M30, true), M31, true), M31.slice(0, 7), true);
var NM28 = range(-28, 0);
var NM29 = range(-29, 0);
var NM30 = range(-30, 0);
var NM31 = range(-31, 0);
var NMDAY366MASK = __spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray([], NM31, true), NM29, true), NM31, true), NM30, true), NM31, true), NM30, true), NM31, true), NM31, true), NM30, true), NM31, true), NM30, true), NM31, true), NM31.slice(0, 7), true);
var NMDAY365MASK = __spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray([], NM31, true), NM28, true), NM31, true), NM30, true), NM31, true), NM30, true), NM31, true), NM31, true), NM30, true), NM31, true), NM30, true), NM31, true), NM31.slice(0, 7), true);
var M366RANGE = [
	0,
	31,
	60,
	91,
	121,
	152,
	182,
	213,
	244,
	274,
	305,
	335,
	366
];
var M365RANGE = [
	0,
	31,
	59,
	90,
	120,
	151,
	181,
	212,
	243,
	273,
	304,
	334,
	365
];
var WDAYMASK = (function() {
	var wdaymask = [];
	for (var i = 0; i < 55; i++) wdaymask = wdaymask.concat(range(7));
	return wdaymask;
})();
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/iterinfo/yearinfo.js
function rebuildYear(year, options) {
	var firstyday = datetime(year, 1, 1);
	var yearlen = isLeapYear(year) ? 366 : 365;
	var nextyearlen = isLeapYear(year + 1) ? 366 : 365;
	var yearordinal = toOrdinal(firstyday);
	var yearweekday = getWeekday(firstyday);
	var result = __assign(__assign({
		yearlen,
		nextyearlen,
		yearordinal,
		yearweekday
	}, baseYearMasks(year)), { wnomask: null });
	if (empty(options.byweekno)) return result;
	result.wnomask = repeat(0, yearlen + 7);
	var firstwkst;
	var wyearlen;
	var no1wkst = firstwkst = pymod(7 - yearweekday + options.wkst, 7);
	if (no1wkst >= 4) {
		no1wkst = 0;
		wyearlen = result.yearlen + pymod(yearweekday - options.wkst, 7);
	} else wyearlen = yearlen - no1wkst;
	var div = Math.floor(wyearlen / 7);
	var mod = pymod(wyearlen, 7);
	var numweeks = Math.floor(div + mod / 4);
	for (var j = 0; j < options.byweekno.length; j++) {
		var n = options.byweekno[j];
		if (n < 0) n += numweeks + 1;
		if (!(n > 0 && n <= numweeks)) continue;
		var i = void 0;
		if (n > 1) {
			i = no1wkst + (n - 1) * 7;
			if (no1wkst !== firstwkst) i -= 7 - firstwkst;
		} else i = no1wkst;
		for (var k = 0; k < 7; k++) {
			result.wnomask[i] = 1;
			i++;
			if (result.wdaymask[i] === options.wkst) break;
		}
	}
	if (includes(options.byweekno, 1)) {
		var i = no1wkst + numweeks * 7;
		if (no1wkst !== firstwkst) i -= 7 - firstwkst;
		if (i < yearlen) for (var j = 0; j < 7; j++) {
			result.wnomask[i] = 1;
			i += 1;
			if (result.wdaymask[i] === options.wkst) break;
		}
	}
	if (no1wkst) {
		var lnumweeks = void 0;
		if (!includes(options.byweekno, -1)) {
			var lyearweekday = getWeekday(datetime(year - 1, 1, 1));
			var lno1wkst = pymod(7 - lyearweekday.valueOf() + options.wkst, 7);
			var lyearlen = isLeapYear(year - 1) ? 366 : 365;
			var weekst = void 0;
			if (lno1wkst >= 4) {
				lno1wkst = 0;
				weekst = lyearlen + pymod(lyearweekday - options.wkst, 7);
			} else weekst = yearlen - no1wkst;
			lnumweeks = Math.floor(52 + pymod(weekst, 7) / 4);
		} else lnumweeks = -1;
		if (includes(options.byweekno, lnumweeks)) for (var i = 0; i < no1wkst; i++) result.wnomask[i] = 1;
	}
	return result;
}
function baseYearMasks(year) {
	var yearlen = isLeapYear(year) ? 366 : 365;
	var wday = getWeekday(datetime(year, 1, 1));
	if (yearlen === 365) return {
		mmask: M365MASK,
		mdaymask: MDAY365MASK,
		nmdaymask: NMDAY365MASK,
		wdaymask: WDAYMASK.slice(wday),
		mrange: M365RANGE
	};
	return {
		mmask: M366MASK,
		mdaymask: MDAY366MASK,
		nmdaymask: NMDAY366MASK,
		wdaymask: WDAYMASK.slice(wday),
		mrange: M366RANGE
	};
}
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/iterinfo/monthinfo.js
function rebuildMonth(year, month, yearlen, mrange, wdaymask, options) {
	var result = {
		lastyear: year,
		lastmonth: month,
		nwdaymask: []
	};
	var ranges = [];
	if (options.freq === RRule.YEARLY) {
		if (empty(options.bymonth)) ranges = [[0, yearlen]];
		else for (var j = 0; j < options.bymonth.length; j++) {
			month = options.bymonth[j];
			ranges.push(mrange.slice(month - 1, month + 1));
		}
	} else if (options.freq === RRule.MONTHLY) ranges = [mrange.slice(month - 1, month + 1)];
	if (empty(ranges)) return result;
	result.nwdaymask = repeat(0, yearlen);
	for (var j = 0; j < ranges.length; j++) {
		var rang = ranges[j];
		var first = rang[0];
		var last = rang[1] - 1;
		for (var k = 0; k < options.bynweekday.length; k++) {
			var i = void 0;
			var _a = options.bynweekday[k], wday = _a[0], n = _a[1];
			if (n < 0) {
				i = last + (n + 1) * 7;
				i -= pymod(wdaymask[i] - wday, 7);
			} else {
				i = first + (n - 1) * 7;
				i += pymod(7 - wdaymask[i] + wday, 7);
			}
			if (first <= i && i <= last) result.nwdaymask[i] = 1;
		}
	}
	return result;
}
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/iterinfo/easter.js
function easter(y, offset) {
	if (offset === void 0) offset = 0;
	var a = y % 19;
	var b = Math.floor(y / 100);
	var c = y % 100;
	var d = Math.floor(b / 4);
	var e = b % 4;
	var f = Math.floor((b + 8) / 25);
	var g = Math.floor((b - f + 1) / 3);
	var h = Math.floor(19 * a + b - d - g + 15) % 30;
	var i = Math.floor(c / 4);
	var k = c % 4;
	var l = Math.floor(32 + 2 * e + 2 * i - h - k) % 7;
	var m = Math.floor((a + 11 * h + 22 * l) / 451);
	var month = Math.floor((h + l - 7 * m + 114) / 31);
	var day = (h + l - 7 * m + 114) % 31 + 1;
	var date = Date.UTC(y, month - 1, day + offset);
	return [Math.ceil((date - Date.UTC(y, 0, 1)) / 864e5)];
}
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/iterinfo/index.js
var Iterinfo = function() {
	function Iterinfo(options) {
		this.options = options;
	}
	Iterinfo.prototype.rebuild = function(year, month) {
		var options = this.options;
		if (year !== this.lastyear) this.yearinfo = rebuildYear(year, options);
		if (notEmpty(options.bynweekday) && (month !== this.lastmonth || year !== this.lastyear)) {
			var _a = this.yearinfo, yearlen = _a.yearlen, mrange = _a.mrange, wdaymask = _a.wdaymask;
			this.monthinfo = rebuildMonth(year, month, yearlen, mrange, wdaymask, options);
		}
		if (isPresent(options.byeaster)) this.eastermask = easter(year, options.byeaster);
	};
	Object.defineProperty(Iterinfo.prototype, "lastyear", {
		get: function() {
			return this.monthinfo ? this.monthinfo.lastyear : null;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(Iterinfo.prototype, "lastmonth", {
		get: function() {
			return this.monthinfo ? this.monthinfo.lastmonth : null;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(Iterinfo.prototype, "yearlen", {
		get: function() {
			return this.yearinfo.yearlen;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(Iterinfo.prototype, "yearordinal", {
		get: function() {
			return this.yearinfo.yearordinal;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(Iterinfo.prototype, "mrange", {
		get: function() {
			return this.yearinfo.mrange;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(Iterinfo.prototype, "wdaymask", {
		get: function() {
			return this.yearinfo.wdaymask;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(Iterinfo.prototype, "mmask", {
		get: function() {
			return this.yearinfo.mmask;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(Iterinfo.prototype, "wnomask", {
		get: function() {
			return this.yearinfo.wnomask;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(Iterinfo.prototype, "nwdaymask", {
		get: function() {
			return this.monthinfo ? this.monthinfo.nwdaymask : [];
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(Iterinfo.prototype, "nextyearlen", {
		get: function() {
			return this.yearinfo.nextyearlen;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(Iterinfo.prototype, "mdaymask", {
		get: function() {
			return this.yearinfo.mdaymask;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(Iterinfo.prototype, "nmdaymask", {
		get: function() {
			return this.yearinfo.nmdaymask;
		},
		enumerable: false,
		configurable: true
	});
	Iterinfo.prototype.ydayset = function() {
		return [
			range(this.yearlen),
			0,
			this.yearlen
		];
	};
	Iterinfo.prototype.mdayset = function(_, month) {
		var start = this.mrange[month - 1];
		var end = this.mrange[month];
		var set = repeat(null, this.yearlen);
		for (var i = start; i < end; i++) set[i] = i;
		return [
			set,
			start,
			end
		];
	};
	Iterinfo.prototype.wdayset = function(year, month, day) {
		var set = repeat(null, this.yearlen + 7);
		var i = toOrdinal(datetime(year, month, day)) - this.yearordinal;
		var start = i;
		for (var j = 0; j < 7; j++) {
			set[i] = i;
			++i;
			if (this.wdaymask[i] === this.options.wkst) break;
		}
		return [
			set,
			start,
			i
		];
	};
	Iterinfo.prototype.ddayset = function(year, month, day) {
		var set = repeat(null, this.yearlen);
		var i = toOrdinal(datetime(year, month, day)) - this.yearordinal;
		set[i] = i;
		return [
			set,
			i,
			i + 1
		];
	};
	Iterinfo.prototype.htimeset = function(hour, _, second, millisecond) {
		var _this = this;
		var set = [];
		this.options.byminute.forEach(function(minute) {
			set = set.concat(_this.mtimeset(hour, minute, second, millisecond));
		});
		sort(set);
		return set;
	};
	Iterinfo.prototype.mtimeset = function(hour, minute, _, millisecond) {
		var set = this.options.bysecond.map(function(second) {
			return new Time(hour, minute, second, millisecond);
		});
		sort(set);
		return set;
	};
	Iterinfo.prototype.stimeset = function(hour, minute, second, millisecond) {
		return [new Time(hour, minute, second, millisecond)];
	};
	Iterinfo.prototype.getdayset = function(freq) {
		switch (freq) {
			case Frequency.YEARLY: return this.ydayset.bind(this);
			case Frequency.MONTHLY: return this.mdayset.bind(this);
			case Frequency.WEEKLY: return this.wdayset.bind(this);
			case Frequency.DAILY: return this.ddayset.bind(this);
			default: return this.ddayset.bind(this);
		}
	};
	Iterinfo.prototype.gettimeset = function(freq) {
		switch (freq) {
			case Frequency.HOURLY: return this.htimeset.bind(this);
			case Frequency.MINUTELY: return this.mtimeset.bind(this);
			case Frequency.SECONDLY: return this.stimeset.bind(this);
		}
	};
	return Iterinfo;
}();
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/iter/poslist.js
function buildPoslist(bysetpos, timeset, start, end, ii, dayset) {
	var poslist = [];
	for (var j = 0; j < bysetpos.length; j++) {
		var daypos = void 0;
		var timepos = void 0;
		var pos = bysetpos[j];
		if (pos < 0) {
			daypos = Math.floor(pos / timeset.length);
			timepos = pymod(pos, timeset.length);
		} else {
			daypos = Math.floor((pos - 1) / timeset.length);
			timepos = pymod(pos - 1, timeset.length);
		}
		var tmp = [];
		for (var k = start; k < end; k++) {
			var val = dayset[k];
			if (!isPresent(val)) continue;
			tmp.push(val);
		}
		var i = void 0;
		if (daypos < 0) i = tmp.slice(daypos)[0];
		else i = tmp[daypos];
		var time = timeset[timepos];
		var res = combine(fromOrdinal(ii.yearordinal + i), time);
		if (!includes(poslist, res)) poslist.push(res);
	}
	sort(poslist);
	return poslist;
}
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/iter/index.js
function iter(iterResult, options) {
	var dtstart = options.dtstart, freq = options.freq, interval = options.interval, until = options.until, bysetpos = options.bysetpos;
	var count = options.count;
	if (count === 0 || interval === 0) return emitResult(iterResult);
	var counterDate = DateTime.fromDate(dtstart);
	var ii = new Iterinfo(options);
	ii.rebuild(counterDate.year, counterDate.month);
	var timeset = makeTimeset(ii, counterDate, options);
	for (;;) {
		var _a = ii.getdayset(freq)(counterDate.year, counterDate.month, counterDate.day), dayset = _a[0], start = _a[1], end = _a[2];
		var filtered = removeFilteredDays(dayset, start, end, ii, options);
		if (notEmpty(bysetpos)) {
			var poslist = buildPoslist(bysetpos, timeset, start, end, ii, dayset);
			for (var j = 0; j < poslist.length; j++) {
				var res = poslist[j];
				if (until && res > until) return emitResult(iterResult);
				if (res >= dtstart) {
					var rezonedDate = rezoneIfNeeded(res, options);
					if (!iterResult.accept(rezonedDate)) return emitResult(iterResult);
					if (count) {
						--count;
						if (!count) return emitResult(iterResult);
					}
				}
			}
		} else for (var j = start; j < end; j++) {
			var currentDay = dayset[j];
			if (!isPresent(currentDay)) continue;
			var date = fromOrdinal(ii.yearordinal + currentDay);
			for (var k = 0; k < timeset.length; k++) {
				var res = combine(date, timeset[k]);
				if (until && res > until) return emitResult(iterResult);
				if (res >= dtstart) {
					var rezonedDate = rezoneIfNeeded(res, options);
					if (!iterResult.accept(rezonedDate)) return emitResult(iterResult);
					if (count) {
						--count;
						if (!count) return emitResult(iterResult);
					}
				}
			}
		}
		if (options.interval === 0) return emitResult(iterResult);
		counterDate.add(options, filtered);
		if (counterDate.year > 9999) return emitResult(iterResult);
		if (!freqIsDailyOrGreater(freq)) timeset = ii.gettimeset(freq)(counterDate.hour, counterDate.minute, counterDate.second, 0);
		ii.rebuild(counterDate.year, counterDate.month);
	}
}
function isFiltered(ii, currentDay, options) {
	var bymonth = options.bymonth, byweekno = options.byweekno, byweekday = options.byweekday, byeaster = options.byeaster, bymonthday = options.bymonthday, bynmonthday = options.bynmonthday, byyearday = options.byyearday;
	return notEmpty(bymonth) && !includes(bymonth, ii.mmask[currentDay]) || notEmpty(byweekno) && !ii.wnomask[currentDay] || notEmpty(byweekday) && !includes(byweekday, ii.wdaymask[currentDay]) || notEmpty(ii.nwdaymask) && !ii.nwdaymask[currentDay] || byeaster !== null && !includes(ii.eastermask, currentDay) || (notEmpty(bymonthday) || notEmpty(bynmonthday)) && !includes(bymonthday, ii.mdaymask[currentDay]) && !includes(bynmonthday, ii.nmdaymask[currentDay]) || notEmpty(byyearday) && (currentDay < ii.yearlen && !includes(byyearday, currentDay + 1) && !includes(byyearday, -ii.yearlen + currentDay) || currentDay >= ii.yearlen && !includes(byyearday, currentDay + 1 - ii.yearlen) && !includes(byyearday, -ii.nextyearlen + currentDay - ii.yearlen));
}
function rezoneIfNeeded(date, options) {
	return new DateWithZone(date, options.tzid).rezonedDate();
}
function emitResult(iterResult) {
	return iterResult.getValue();
}
function removeFilteredDays(dayset, start, end, ii, options) {
	var filtered = false;
	for (var dayCounter = start; dayCounter < end; dayCounter++) {
		var currentDay = dayset[dayCounter];
		filtered = isFiltered(ii, currentDay, options);
		if (filtered) dayset[currentDay] = null;
	}
	return filtered;
}
function makeTimeset(ii, counterDate, options) {
	var freq = options.freq, byhour = options.byhour, byminute = options.byminute, bysecond = options.bysecond;
	if (freqIsDailyOrGreater(freq)) return buildTimeset(options);
	if (freq >= RRule.HOURLY && notEmpty(byhour) && !includes(byhour, counterDate.hour) || freq >= RRule.MINUTELY && notEmpty(byminute) && !includes(byminute, counterDate.minute) || freq >= RRule.SECONDLY && notEmpty(bysecond) && !includes(bysecond, counterDate.second)) return [];
	return ii.gettimeset(freq)(counterDate.hour, counterDate.minute, counterDate.second, counterDate.millisecond);
}
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/rrule.js
var Days = {
	MO: new Weekday(0),
	TU: new Weekday(1),
	WE: new Weekday(2),
	TH: new Weekday(3),
	FR: new Weekday(4),
	SA: new Weekday(5),
	SU: new Weekday(6)
};
var DEFAULT_OPTIONS$1 = {
	freq: Frequency.YEARLY,
	dtstart: null,
	interval: 1,
	wkst: Days.MO,
	count: null,
	until: null,
	tzid: null,
	bysetpos: null,
	bymonth: null,
	bymonthday: null,
	bynmonthday: null,
	byyearday: null,
	byweekno: null,
	byweekday: null,
	bynweekday: null,
	byhour: null,
	byminute: null,
	bysecond: null,
	byeaster: null
};
var defaultKeys = Object.keys(DEFAULT_OPTIONS$1);
/**
*
* @param {Options?} options - see <http://labix.org/python-dateutil/#head-cf004ee9a75592797e076752b2a889c10f445418>
* - The only required option is `freq`, one of RRule.YEARLY, RRule.MONTHLY, ...
* @constructor
*/
var RRule = function() {
	function RRule(options, noCache) {
		if (options === void 0) options = {};
		if (noCache === void 0) noCache = false;
		this._cache = noCache ? null : new Cache();
		this.origOptions = initializeOptions$1(options);
		var parsedOptions = parseOptions(options).parsedOptions;
		this.options = parsedOptions;
	}
	RRule.parseText = function(text, language) {
		return parseText(text, language);
	};
	RRule.fromText = function(text, language) {
		return fromText(text, language);
	};
	RRule.fromString = function(str) {
		return new RRule(RRule.parseString(str) || void 0);
	};
	RRule.prototype._iter = function(iterResult) {
		return iter(iterResult, this.options);
	};
	RRule.prototype._cacheGet = function(what, args) {
		if (!this._cache) return false;
		return this._cache._cacheGet(what, args);
	};
	RRule.prototype._cacheAdd = function(what, value, args) {
		if (!this._cache) return;
		return this._cache._cacheAdd(what, value, args);
	};
	/**
	* @param {Function} iterator - optional function that will be called
	* on each date that is added. It can return false
	* to stop the iteration.
	* @return Array containing all recurrences.
	*/
	RRule.prototype.all = function(iterator) {
		if (iterator) return this._iter(new CallbackIterResult("all", {}, iterator));
		var result = this._cacheGet("all");
		if (result === false) {
			result = this._iter(new IterResult("all", {}));
			this._cacheAdd("all", result);
		}
		return result;
	};
	/**
	* Returns all the occurrences of the rrule between after and before.
	* The inc keyword defines what happens if after and/or before are
	* themselves occurrences. With inc == True, they will be included in the
	* list, if they are found in the recurrence set.
	*
	* @return Array
	*/
	RRule.prototype.between = function(after, before, inc, iterator) {
		if (inc === void 0) inc = false;
		if (!isValidDate(after) || !isValidDate(before)) throw new Error("Invalid date passed in to RRule.between");
		var args = {
			before,
			after,
			inc
		};
		if (iterator) return this._iter(new CallbackIterResult("between", args, iterator));
		var result = this._cacheGet("between", args);
		if (result === false) {
			result = this._iter(new IterResult("between", args));
			this._cacheAdd("between", result, args);
		}
		return result;
	};
	/**
	* Returns the last recurrence before the given datetime instance.
	* The inc keyword defines what happens if dt is an occurrence.
	* With inc == True, if dt itself is an occurrence, it will be returned.
	*
	* @return Date or null
	*/
	RRule.prototype.before = function(dt, inc) {
		if (inc === void 0) inc = false;
		if (!isValidDate(dt)) throw new Error("Invalid date passed in to RRule.before");
		var args = {
			dt,
			inc
		};
		var result = this._cacheGet("before", args);
		if (result === false) {
			result = this._iter(new IterResult("before", args));
			this._cacheAdd("before", result, args);
		}
		return result;
	};
	/**
	* Returns the first recurrence after the given datetime instance.
	* The inc keyword defines what happens if dt is an occurrence.
	* With inc == True, if dt itself is an occurrence, it will be returned.
	*
	* @return Date or null
	*/
	RRule.prototype.after = function(dt, inc) {
		if (inc === void 0) inc = false;
		if (!isValidDate(dt)) throw new Error("Invalid date passed in to RRule.after");
		var args = {
			dt,
			inc
		};
		var result = this._cacheGet("after", args);
		if (result === false) {
			result = this._iter(new IterResult("after", args));
			this._cacheAdd("after", result, args);
		}
		return result;
	};
	/**
	* Returns the number of recurrences in this set. It will have go trough
	* the whole recurrence, if this hasn't been done before.
	*/
	RRule.prototype.count = function() {
		return this.all().length;
	};
	/**
	* Converts the rrule into its string representation
	*
	* @see <http://www.ietf.org/rfc/rfc2445.txt>
	* @return String
	*/
	RRule.prototype.toString = function() {
		return optionsToString(this.origOptions);
	};
	/**
	* Will convert all rules described in nlp:ToText
	* to text.
	*/
	RRule.prototype.toText = function(gettext, language, dateFormatter) {
		return toText(this, gettext, language, dateFormatter);
	};
	RRule.prototype.isFullyConvertibleToText = function() {
		return isFullyConvertible(this);
	};
	/**
	* @return a RRule instance with the same freq and options
	* as this one (cache is not cloned)
	*/
	RRule.prototype.clone = function() {
		return new RRule(this.origOptions);
	};
	RRule.FREQUENCIES = [
		"YEARLY",
		"MONTHLY",
		"WEEKLY",
		"DAILY",
		"HOURLY",
		"MINUTELY",
		"SECONDLY"
	];
	RRule.YEARLY = Frequency.YEARLY;
	RRule.MONTHLY = Frequency.MONTHLY;
	RRule.WEEKLY = Frequency.WEEKLY;
	RRule.DAILY = Frequency.DAILY;
	RRule.HOURLY = Frequency.HOURLY;
	RRule.MINUTELY = Frequency.MINUTELY;
	RRule.SECONDLY = Frequency.SECONDLY;
	RRule.MO = Days.MO;
	RRule.TU = Days.TU;
	RRule.WE = Days.WE;
	RRule.TH = Days.TH;
	RRule.FR = Days.FR;
	RRule.SA = Days.SA;
	RRule.SU = Days.SU;
	RRule.parseString = parseString;
	RRule.optionsToString = optionsToString;
	return RRule;
}();
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/iterset.js
function iterSet(iterResult, _rrule, _exrule, _rdate, _exdate, tzid) {
	var _exdateHash = {};
	var _accept = iterResult.accept;
	function evalExdate(after, before) {
		_exrule.forEach(function(rrule) {
			rrule.between(after, before, true).forEach(function(date) {
				_exdateHash[Number(date)] = true;
			});
		});
	}
	_exdate.forEach(function(date) {
		var zonedDate = new DateWithZone(date, tzid).rezonedDate();
		_exdateHash[Number(zonedDate)] = true;
	});
	iterResult.accept = function(date) {
		var dt = Number(date);
		if (isNaN(dt)) return _accept.call(this, date);
		if (!_exdateHash[dt]) {
			evalExdate(/* @__PURE__ */ new Date(dt - 1), new Date(dt + 1));
			if (!_exdateHash[dt]) {
				_exdateHash[dt] = true;
				return _accept.call(this, date);
			}
		}
		return true;
	};
	if (iterResult.method === "between") {
		evalExdate(iterResult.args.after, iterResult.args.before);
		iterResult.accept = function(date) {
			var dt = Number(date);
			if (!_exdateHash[dt]) {
				_exdateHash[dt] = true;
				return _accept.call(this, date);
			}
			return true;
		};
	}
	for (var i = 0; i < _rdate.length; i++) {
		var zonedDate = new DateWithZone(_rdate[i], tzid).rezonedDate();
		if (!iterResult.accept(new Date(zonedDate.getTime()))) break;
	}
	_rrule.forEach(function(rrule) {
		iter(iterResult, rrule.options);
	});
	var res = iterResult._result;
	sort(res);
	switch (iterResult.method) {
		case "all":
		case "between": return res;
		case "before": return res.length && res[res.length - 1] || null;
		default: return res.length && res[0] || null;
	}
}
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/rrulestr.js
/**
* RRuleStr
* To parse a set of rrule strings
*/
var DEFAULT_OPTIONS = {
	dtstart: null,
	cache: false,
	unfold: false,
	forceset: false,
	compatible: false,
	tzid: null
};
function parseInput(s, options) {
	var rrulevals = [];
	var rdatevals = [];
	var exrulevals = [];
	var exdatevals = [];
	var parsedDtstart = parseDtstart(s);
	var dtstart = parsedDtstart.dtstart;
	var tzid = parsedDtstart.tzid;
	splitIntoLines(s, options.unfold).forEach(function(line) {
		var _a;
		if (!line) return;
		var _b = breakDownLine(line), name = _b.name, parms = _b.parms, value = _b.value;
		switch (name.toUpperCase()) {
			case "RRULE":
				if (parms.length) throw new Error("unsupported RRULE parm: ".concat(parms.join(",")));
				rrulevals.push(parseString(line));
				break;
			case "RDATE":
				var rdateTzid = ((_a = /RDATE(?:;TZID=([^:=]+))?/i.exec(line)) !== null && _a !== void 0 ? _a : [])[1];
				if (rdateTzid && !tzid) tzid = rdateTzid;
				rdatevals = rdatevals.concat(parseRDate(value, parms));
				break;
			case "EXRULE":
				if (parms.length) throw new Error("unsupported EXRULE parm: ".concat(parms.join(",")));
				exrulevals.push(parseString(value));
				break;
			case "EXDATE":
				exdatevals = exdatevals.concat(parseRDate(value, parms));
				break;
			case "DTSTART": break;
			default: throw new Error("unsupported property: " + name);
		}
	});
	return {
		dtstart,
		tzid,
		rrulevals,
		rdatevals,
		exrulevals,
		exdatevals
	};
}
function buildRule(s, options) {
	var _a = parseInput(s, options), rrulevals = _a.rrulevals, rdatevals = _a.rdatevals, exrulevals = _a.exrulevals, exdatevals = _a.exdatevals, dtstart = _a.dtstart, tzid = _a.tzid;
	var noCache = options.cache === false;
	if (options.compatible) {
		options.forceset = true;
		options.unfold = true;
	}
	if (options.forceset || rrulevals.length > 1 || rdatevals.length || exrulevals.length || exdatevals.length) {
		var rset_1 = new RRuleSet(noCache);
		rset_1.dtstart(dtstart);
		rset_1.tzid(tzid || void 0);
		rrulevals.forEach(function(val) {
			rset_1.rrule(new RRule(groomRruleOptions(val, dtstart, tzid), noCache));
		});
		rdatevals.forEach(function(date) {
			rset_1.rdate(date);
		});
		exrulevals.forEach(function(val) {
			rset_1.exrule(new RRule(groomRruleOptions(val, dtstart, tzid), noCache));
		});
		exdatevals.forEach(function(date) {
			rset_1.exdate(date);
		});
		if (options.compatible && options.dtstart) rset_1.rdate(dtstart);
		return rset_1;
	}
	var val = rrulevals[0] || {};
	return new RRule(groomRruleOptions(val, val.dtstart || options.dtstart || dtstart, val.tzid || options.tzid || tzid), noCache);
}
function rrulestr(s, options) {
	if (options === void 0) options = {};
	return buildRule(s, initializeOptions(options));
}
function groomRruleOptions(val, dtstart, tzid) {
	return __assign(__assign({}, val), {
		dtstart,
		tzid
	});
}
function initializeOptions(options) {
	var invalid = [];
	var keys = Object.keys(options);
	var defaultKeys = Object.keys(DEFAULT_OPTIONS);
	keys.forEach(function(key) {
		if (!includes(defaultKeys, key)) invalid.push(key);
	});
	if (invalid.length) throw new Error("Invalid options: " + invalid.join(", "));
	return __assign(__assign({}, DEFAULT_OPTIONS), options);
}
function extractName(line) {
	if (line.indexOf(":") === -1) return {
		name: "RRULE",
		value: line
	};
	var _a = split(line, ":", 1);
	return {
		name: _a[0],
		value: _a[1]
	};
}
function breakDownLine(line) {
	var _a = extractName(line), name = _a.name, value = _a.value;
	var parms = name.split(";");
	if (!parms) throw new Error("empty property name");
	return {
		name: parms[0].toUpperCase(),
		parms: parms.slice(1),
		value
	};
}
function splitIntoLines(s, unfold) {
	if (unfold === void 0) unfold = false;
	s = s && s.trim();
	if (!s) throw new Error("Invalid empty string");
	if (!unfold) return s.split(/\s/);
	var lines = s.split("\n");
	var i = 0;
	while (i < lines.length) {
		var line = lines[i] = lines[i].replace(/\s+$/g, "");
		if (!line) lines.splice(i, 1);
		else if (i > 0 && line[0] === " ") {
			lines[i - 1] += line.slice(1);
			lines.splice(i, 1);
		} else i += 1;
	}
	return lines;
}
function validateDateParm(parms) {
	parms.forEach(function(parm) {
		if (!/(VALUE=DATE(-TIME)?)|(TZID=)/.test(parm)) throw new Error("unsupported RDATE/EXDATE parm: " + parm);
	});
}
function parseRDate(rdateval, parms) {
	validateDateParm(parms);
	return rdateval.split(",").map(function(datestr) {
		return untilStringToDate(datestr);
	});
}
// node_modules/.pnpm/rrule@2.8.1/node_modules/rrule/dist/esm/rruleset.js
function createGetterSetter(fieldName) {
	var _this = this;
	return function(field) {
		if (field !== void 0) _this["_".concat(fieldName)] = field;
		if (_this["_".concat(fieldName)] !== void 0) return _this["_".concat(fieldName)];
		for (var i = 0; i < _this._rrule.length; i++) {
			var field_1 = _this._rrule[i].origOptions[fieldName];
			if (field_1) return field_1;
		}
	};
}
var RRuleSet = function(_super) {
	__extends(RRuleSet, _super);
	/**
	*
	* @param {Boolean?} noCache
	* The same stratagy as RRule on cache, default to false
	* @constructor
	*/
	function RRuleSet(noCache) {
		if (noCache === void 0) noCache = false;
		var _this = _super.call(this, {}, noCache) || this;
		_this.dtstart = createGetterSetter.apply(_this, ["dtstart"]);
		_this.tzid = createGetterSetter.apply(_this, ["tzid"]);
		_this._rrule = [];
		_this._rdate = [];
		_this._exrule = [];
		_this._exdate = [];
		return _this;
	}
	RRuleSet.prototype._iter = function(iterResult) {
		return iterSet(iterResult, this._rrule, this._exrule, this._rdate, this._exdate, this.tzid());
	};
	/**
	* Adds an RRule to the set
	*
	* @param {RRule}
	*/
	RRuleSet.prototype.rrule = function(rrule) {
		_addRule(rrule, this._rrule);
	};
	/**
	* Adds an EXRULE to the set
	*
	* @param {RRule}
	*/
	RRuleSet.prototype.exrule = function(rrule) {
		_addRule(rrule, this._exrule);
	};
	/**
	* Adds an RDate to the set
	*
	* @param {Date}
	*/
	RRuleSet.prototype.rdate = function(date) {
		_addDate(date, this._rdate);
	};
	/**
	* Adds an EXDATE to the set
	*
	* @param {Date}
	*/
	RRuleSet.prototype.exdate = function(date) {
		_addDate(date, this._exdate);
	};
	/**
	* Get list of included rrules in this recurrence set.
	*
	* @return List of rrules
	*/
	RRuleSet.prototype.rrules = function() {
		return this._rrule.map(function(e) {
			return rrulestr(e.toString());
		});
	};
	/**
	* Get list of excluded rrules in this recurrence set.
	*
	* @return List of exrules
	*/
	RRuleSet.prototype.exrules = function() {
		return this._exrule.map(function(e) {
			return rrulestr(e.toString());
		});
	};
	/**
	* Get list of included datetimes in this recurrence set.
	*
	* @return List of rdates
	*/
	RRuleSet.prototype.rdates = function() {
		return this._rdate.map(function(e) {
			return new Date(e.getTime());
		});
	};
	/**
	* Get list of included datetimes in this recurrence set.
	*
	* @return List of exdates
	*/
	RRuleSet.prototype.exdates = function() {
		return this._exdate.map(function(e) {
			return new Date(e.getTime());
		});
	};
	RRuleSet.prototype.valueOf = function() {
		var result = [];
		if (!this._rrule.length && this._dtstart) result = result.concat(optionsToString({ dtstart: this._dtstart }));
		this._rrule.forEach(function(rrule) {
			result = result.concat(rrule.toString().split("\n"));
		});
		this._exrule.forEach(function(exrule) {
			result = result.concat(exrule.toString().split("\n").map(function(line) {
				return line.replace(/^RRULE:/, "EXRULE:");
			}).filter(function(line) {
				return !/^DTSTART/.test(line);
			}));
		});
		if (this._rdate.length) result.push(rdatesToString("RDATE", this._rdate, this.tzid()));
		if (this._exdate.length) result.push(rdatesToString("EXDATE", this._exdate, this.tzid()));
		return result;
	};
	/**
	* to generate recurrence field such as:
	* DTSTART:19970902T010000Z
	* RRULE:FREQ=YEARLY;COUNT=2;BYDAY=TU
	* RRULE:FREQ=YEARLY;COUNT=1;BYDAY=TH
	*/
	RRuleSet.prototype.toString = function() {
		return this.valueOf().join("\n");
	};
	/**
	* Create a new RRuleSet Object completely base on current instance
	*/
	RRuleSet.prototype.clone = function() {
		var rrs = new RRuleSet(!!this._cache);
		this._rrule.forEach(function(rule) {
			return rrs.rrule(rule.clone());
		});
		this._exrule.forEach(function(rule) {
			return rrs.exrule(rule.clone());
		});
		this._rdate.forEach(function(date) {
			return rrs.rdate(new Date(date.getTime()));
		});
		this._exdate.forEach(function(date) {
			return rrs.exdate(new Date(date.getTime()));
		});
		return rrs;
	};
	return RRuleSet;
}(RRule);
function _addRule(rrule, collection) {
	if (!(rrule instanceof RRule)) throw new TypeError(String(rrule) + " is not RRule instance");
	if (!includes(collection.map(String), String(rrule))) collection.push(rrule);
}
function _addDate(date, collection) {
	if (!(date instanceof Date)) throw new TypeError(String(date) + " is not Date instance");
	if (!includes(collection.map(Number), Number(date))) {
		collection.push(date);
		sort(collection);
	}
}
function rdatesToString(param, rdates, tzid) {
	var isUTC = !tzid || tzid.toUpperCase() === "UTC";
	var header = isUTC ? "".concat(param, ":") : "".concat(param, ";TZID=").concat(tzid, ":");
	var dateString = rdates.map(function(rdate) {
		return timeToUntilString(rdate.valueOf(), isUTC);
	}).join(",");
	return "".concat(header).concat(dateString);
}
// src/core/recorrencia/regra.ts
var DIAS = {
	MO: 1,
	TU: 2,
	WE: 3,
	TH: 4,
	FR: 5,
	SA: 6,
	SU: 7
};
var SUPORTADAS = /* @__PURE__ */ new Set([
	"FREQ",
	"INTERVAL",
	"BYDAY",
	"BYMONTHDAY",
	"BYMONTH",
	"WKST"
]);
function lerRegra(rrule) {
	const partesRegra = Object.fromEntries(rrule.replace(/^RRULE:/, "").split(";").filter(Boolean).map((p) => p.split("=")));
	const freq = partesRegra.FREQ;
	if (![
		"DAILY",
		"WEEKLY",
		"MONTHLY",
		"YEARLY"
	].includes(freq)) throw new Error(`Frequência não suportada: ${rrule}`);
	const regra = {
		freq,
		intervalo: Number(partesRegra.INTERVAL ?? 1)
	};
	if (Object.keys(partesRegra).some((k) => !SUPORTADAS.has(k)) || /[+-]?\d(MO|TU|WE|TH|FR|SA|SU)/.test(partesRegra.BYDAY ?? "") || (partesRegra.BYMONTHDAY ?? "").includes(",")) return {
		...regra,
		complexa: rrule.replace(/^RRULE:/, "")
	};
	if (partesRegra.BYDAY) regra.diasSemana = partesRegra.BYDAY.split(",").map((d) => DIAS[d]);
	if (partesRegra.BYMONTHDAY) regra.diaMes = Number(partesRegra.BYMONTHDAY);
	if (partesRegra.BYMONTH) regra.meses = partesRegra.BYMONTH.split(",").map(Number).sort((a, b) => a - b);
	return regra;
}
/** Regra por defeito de cada periodicidade (o formulário acrescenta dia e meses). */
var REGRA_POR_DEFEITO = {
	semanal: "FREQ=WEEKLY",
	mensal: "FREQ=MONTHLY",
	trimestral: "FREQ=MONTHLY;INTERVAL=3",
	semestral: "FREQ=MONTHLY;INTERVAL=6",
	anual: "FREQ=YEARLY"
};
/** Janela de aviso por defeito, em dias (secção 5.1). */
function janelaPorDefeito(p) {
	switch (p) {
		case "semanal": return 1;
		case "mensal": return 3;
		case "trimestral": return 7;
		case "semestral":
		case "anual": return 14;
		default: return 0;
	}
}
var indiceMes = (d) => {
	const { ano, mes } = partes(d);
	return ano * 12 + (mes - 1);
};
var modulo = (a, n) => (a % n + n) % n;
/**
* Primeira ocorrência estritamente depois de `depoisDe`.
* `ancora` fixa o ritmo (semana, mês ou ano de partida) e o dia quando a regra não o indica.
*/
function proximaOcorrencia(regra, depoisDe, ancora) {
	if (regra.complexa) return proximaComRRule(regra.complexa, depoisDe, ancora);
	const n = Math.max(1, regra.intervalo);
	switch (regra.freq) {
		case "DAILY": {
			const passos = Math.floor(diasEntre(ancora, depoisDe) / n) + 1;
			return somarDias(ancora, Math.max(0, passos) * n);
		}
		case "WEEKLY": {
			const dias = regra.diasSemana ?? [diaDaSemana(ancora)];
			const semanaAncora = inicioDaSemana(ancora);
			for (let i = 1; i <= 7 * n + 7; i++) {
				const c = somarDias(depoisDe, i);
				const semanas = diasEntre(semanaAncora, inicioDaSemana(c)) / 7;
				if (dias.includes(diaDaSemana(c)) && modulo(semanas, n) === 0) return c;
			}
			break;
		}
		case "MONTHLY": {
			const dia = regra.diaMes ?? partes(ancora).dia;
			const base = indiceMes(ancora);
			for (let m = indiceMes(depoisDe); m <= indiceMes(depoisDe) + 12 * n + 1; m++) {
				if (modulo(m - base, n) !== 0) continue;
				const c = diaNoMes(Math.floor(m / 12), m % 12 + 1, dia);
				if (comparar(c, depoisDe) > 0) return c;
			}
			break;
		}
		case "YEARLY": {
			const { ano: anoAncora, mes: mesAncora, dia: diaAncora } = partes(ancora);
			const meses = regra.meses ?? [mesAncora];
			const dia = regra.diaMes ?? diaAncora;
			const anoInicio = partes(depoisDe).ano;
			for (let a = anoInicio; a <= anoInicio + n + 1; a++) {
				if (modulo(a - anoAncora, n) !== 0) continue;
				for (const m of meses) {
					const c = diaNoMes(a, m, dia);
					if (comparar(c, depoisDe) > 0) return c;
				}
			}
			break;
		}
	}
	throw new Error(`Sem próxima ocorrência para ${JSON.stringify(regra)}`);
}
/** Primeira ocorrência em `desde` ou depois. */
var ocorrenciaDesde = (regra, desde, ancora) => proximaOcorrencia(regra, somarDias(desde, -1), ancora);
/** Modo "depois de feita": conta um período a partir do dia em que foi tratada. */
function avancarPeriodo(regra, desde) {
	const n = Math.max(1, regra.intervalo);
	switch (regra.freq) {
		case "DAILY": return somarDias(desde, n);
		case "WEEKLY": return somarDias(desde, 7 * n);
		case "MONTHLY": return somarMeses(desde, n);
		case "YEARLY": return somarMeses(desde, 12 * n);
	}
}
function proximaComRRule(regra, depoisDe, ancora) {
	const { ano, mes, dia } = partes(ancora);
	const r = new RRule({
		...RRule.parseString(regra),
		dtstart: new Date(Date.UTC(ano, mes - 1, dia))
	});
	const d = partes(depoisDe);
	const proxima = r.after(new Date(Date.UTC(d.ano, d.mes - 1, d.dia, 23, 59)), false);
	if (!proxima) throw new Error(`Sem próxima ocorrência para ${regra}`);
	return deParts(proxima.getUTCFullYear(), proxima.getUTCMonth() + 1, proxima.getUTCDate());
}
var SIGLAS_DIA = [
	"MO",
	"TU",
	"WE",
	"TH",
	"FR",
	"SA",
	"SU"
];
/**
* RRULE de uma periodicidade a partir da data do primeiro ciclo.
* - "Data fixa": o dia (da semana, do mês, ou dia e mês no anual) fica fixo na regra.
* - "Depois de feita": só a frequência; a próxima data conta a partir do dia em que foi tratada.
*/
function construirRegra(periodicidade, modo, data) {
	const base = REGRA_POR_DEFEITO[periodicidade];
	if (modo === "depois_feita") return base;
	const { mes, dia } = partes(data);
	switch (periodicidade) {
		case "semanal": return `${base};BYDAY=${SIGLAS_DIA[diaDaSemana(data) - 1]}`;
		case "anual": return `${base};BYMONTH=${mes};BYMONTHDAY=${dia}`;
		default: return `${base};BYMONTHDAY=${dia}`;
	}
}
// src/core/recorrencia/motor.ts
/** Hora (Lisboa) a que o débito direto passa a tratado no dia de vencimento (dúvida 16). */
var HORA_DEBITO_DIRETO = "06:00";
var d = (s) => s === null ? null : dataLocal(s);
var outraPessoa = (p) => p === "nuno" ? "rita" : "nuno";
var pausavel = (item) => !item.essencial && item.tipo !== "agendamento";
var ativas = (pausas) => pausas.filter((p) => p.ativa);
/** Pausa ativa que cobre `hoje`, se houver (a que acaba mais tarde). */
function pausaEmCurso(pausas, hoje) {
	return pausas.filter((p) => p.ativa && p.inicio <= hoje && hoje <= p.fim).sort((a, b) => comparar(dataLocal(b.fim), dataLocal(a.fim)))[0] ?? null;
}
/**
* Data a mostrar deste ciclo: o adiamento, se houver, senão a próxima data.
* Uma tarefa não essencial que venceu antes ou durante uma pausa já terminada passa para o dia
* a seguir ao fim da pausa: fica "Hoje" nesse dia, sem acumular ciclos perdidos.
*/
function dataEfetiva(item, pausas, hoje) {
	let data = d(item.adiado_para) ?? d(item.proxima_data);
	if (data === null || !pausavel(item)) return data;
	for (const p of ativas(pausas)) {
		const fim = dataLocal(p.fim);
		if (comparar(fim, hoje) < 0 && comparar(data, fim) <= 0) data = maxData(data, somarDias(fim, 1));
	}
	return data;
}
/** `dias` = dias até à data (negativo se atrasada). */
function estado(item, hoje, pausas = []) {
	const data = dataEfetiva(item, pausas, hoje);
	if (data === null) return { estado: "concluida" };
	const pausa = pausavel(item) ? pausaEmCurso(pausas, hoje) : null;
	if (pausa) return {
		estado: "em_pausa",
		data,
		ate: dataLocal(pausa.fim)
	};
	const dias = diasEntre(hoje, data);
	if (dias < 0) return {
		estado: "atrasada",
		data,
		dias
	};
	if (dias === 0) return {
		estado: "hoje",
		data,
		dias
	};
	if (dias <= item.janela_dias) return {
		estado: "em_breve",
		data,
		dias
	};
	return {
		estado: "escondida",
		data,
		dias
	};
}
/** Próxima data do ciclo depois de tratar em `hoje`. */
function proximaData(item, hoje) {
	if (item.periodicidade === "unica" || item.rrule === null) return null;
	const regra = lerRegra(item.rrule);
	const atual = d(item.proxima_data) ?? hoje;
	const ancora = d(item.data_inicio) ?? atual;
	let nova;
	if (item.modo === "depois_feita") nova = avancarPeriodo(regra, hoje);
	else {
		nova = proximaOcorrencia(regra, atual, ancora);
		if (item.tipo !== "conta" && comparar(nova, hoje) <= 0) nova = proximaOcorrencia(regra, hoje, ancora);
	}
	const inicio = d(item.data_inicio);
	if (inicio && comparar(nova, inicio) < 0) nova = ocorrenciaDesde(regra, inicio, ancora);
	return nova;
}
/**
* Trata o ciclo atual. `quem` é quem tratou (null no débito direto).
* Devolve a alteração ao item e a conclusão com o estado anterior, para o Desfazer repor tudo.
*/
function tratar(item, { quem, agora, origem = "app" }) {
	const hoje = hojeEmLisboa(agora);
	const proximoQuem = item.quem === "alternar" ? outraPessoa(quem ?? item.proximo_quem ?? "rita") : item.proximo_quem;
	return {
		item: {
			proxima_data: proximaData(item, hoje),
			adiado_para: null,
			proximo_quem: proximoQuem
		},
		conclusao: {
			feita_por: origem === "debito_direto" ? null : quem,
			feita_em: agora.toISOString(),
			origem,
			anterior_proxima_data: item.proxima_data,
			anterior_adiado_para: item.adiado_para,
			anterior_proximo_quem: item.proximo_quem
		}
	};
}
/** Repõe o item exatamente como estava antes de tratar. */
function desfazer(conclusao) {
	return {
		proxima_data: d(conclusao.anterior_proxima_data),
		adiado_para: d(conclusao.anterior_adiado_para),
		proximo_quem: conclusao.anterior_proximo_quem
	};
}
/**
* Adiar N dias: muda só este ciclo (`adiado_para`); `proxima_data` fica, por isso os ciclos
* seguintes não mexem. Numa tarefa atrasada, conta a partir de hoje (adiar 1 dia = amanhã).
*/
function adiar(item, dias, hoje) {
	return { adiado_para: somarDias(maxData(d(item.adiado_para) ?? d(item.proxima_data) ?? hoje, hoje), dias) };
}
/**
* A conta com débito direto passa sozinha a tratada no dia de vencimento, a partir das 06:00.
* Se esse ciclo já foi tratado por débito e desfeito (o débito falhou), não volta a tratar.
*/
function debitoDiretoPendente(item, agora, conclusoes = []) {
	if (item.tipo !== "conta" || !item.debito_direto || item.proxima_data === null) return false;
	const hoje = hojeEmLisboa(agora);
	const vence = dataLocal(item.proxima_data);
	if (!(comparar(vence, hoje) < 0 || comparar(vence, hoje) === 0 && horaEmLisboa(agora) >= "06:00")) return false;
	return !conclusoes.some((c) => c.origem === "debito_direto" && c.desfeita && c.anterior_proxima_data === item.proxima_data);
}
var validasPorData = (conclusoes) => conclusoes.filter((c) => !c.desfeita).sort((a, b) => Date.parse(b.feita_em) - Date.parse(a.feita_em));
/** Última conclusão que não foi desfeita. */
var ultimaVez = (conclusoes) => validasPorData(conclusoes)[0] ?? null;
/** A última conclusão, se foi nas últimas 24 h (para coordenação). */
function tratadoRecente(conclusoes, agora) {
	const ultima = ultimaVez(conclusoes);
	if (!ultima) return null;
	const idade = agora.getTime() - Date.parse(ultima.feita_em);
	return idade >= 0 && idade < 864e5 ? ultima : null;
}
function visivelPara(item, filtro) {
	if (filtro === "todos") return true;
	switch (item.quem) {
		case "qualquer":
		case "ambos": return true;
		case "alternar": return item.proximo_quem === filtro;
		default: return item.quem === filtro;
	}
}
// src/core/recorrencia/textos.ts
var MESES = [
	"jan",
	"fev",
	"mar",
	"abr",
	"mai",
	"jun",
	"jul",
	"ago",
	"set",
	"out",
	"nov",
	"dez"
];
var DIAS_SEMANA = [
	"segunda",
	"terça",
	"quarta",
	"quinta",
	"sexta",
	"sábado",
	"domingo"
];
/** "6 dez" */
var diaMes = (d) => {
	const { mes, dia } = partes(d);
	return `${dia} ${MESES[mes - 1]}`;
};
/** "pelo Nuno" / "pela Rita" */
var pela = (chave, nomes) => `${chave === "rita" ? "pela" : "pelo"} ${nomes[chave]}`;
/** "9h", "9h30", "0h05" (hora de Lisboa) */
function horaCurta(instante) {
	const [h, m] = formatInTimeZone(instante, FUSO, "H:mm").split(":");
	return m === "00" ? `${h}h` : `${h}h${m}`;
}
/** "Tratado pelo Nuno às 9h" · "Tratado pela Rita às 21h30" · "Tratado por débito direto às 6h" */
function textoTratado(c, nomes) {
	return `Tratado ${c.feita_por ? pela(c.feita_por, nomes) : "por débito direto"} às ${horaCurta(new Date(c.feita_em))}`;
}
/** "Última vez: 6 dez · Nuno" · "Última vez: 6 dez · Débito direto" · "Ainda não foi tratada" */
function textoUltimaVez(c, nomes) {
	if (!c) return "Ainda não foi tratada";
	return `Última vez: ${diaMes(formatInTimeZone(new Date(c.feita_em), FUSO, "yyyy-MM-dd"))} · ${c.feita_por ? nomes[c.feita_por] : "Débito direto"}`;
}
/** "Nuno" · "Rita" · "Qualquer um" · "Os dois" · "Alterna · Rita" */
function textoQuem(item, nomes) {
	switch (item.quem) {
		case "qualquer": return "Qualquer um";
		case "ambos": return "Os dois";
		case "alternar": return item.proximo_quem ? `Alterna · ${nomes[item.proximo_quem]}` : "Alterna";
		default: return nomes[item.quem];
	}
}
var PERIODICIDADE = {
	unica: "Uma vez",
	semanal: "Semanal",
	mensal: "Mensal",
	trimestral: "Trimestral",
	semestral: "Semestral",
	anual: "Anual",
	personalizada: "Personalizada"
};
var textoPeriodicidade = (p) => PERIODICIDADE[p];
/**
* Quando, relativo a hoje: "há 3 dias", "ontem", "hoje", "amanhã", "sexta" (até 6 dias),
* "6 jan" (mais longe).
*/
function textoQuando(data, hoje) {
	const dias = diasEntre(hoje, data);
	if (dias < -1) return `há ${-dias} dias`;
	if (dias === -1) return "ontem";
	if (dias === 0) return "hoje";
	if (dias === 1) return "amanhã";
	if (dias <= 6) return DIAS_SEMANA[diaDaSemana(data) - 1];
	return diaMes(data);
}
/** "Em pausa até 20 jan" */
var textoEmPausa = (ate) => `Em pausa até ${diaMes(ate)}`;
// src/core/notificacoes/resumos.ts
/** Por defeito (secção 9): todas ligadas menos "quando o outro trata de algo meu". */
var NOTIFICACOES_POR_DEFEITO = {
	resumo_dia: true,
	contas_no_dia: true,
	resumo_semana: true,
	outro_tratou: false
};
/** Horas de Lisboa a que as notificações saem (o cron corre de hora a hora). */
var HORA_RESUMO_DIA = 8;
var HORA_RESUMO_SEMANA = 21;
/** Aviso de garantia: 30 dias antes de acabar (secção 7.8). */
var DIAS_AVISO_GARANTIA = 30;
/** O que esta passagem do cron faz, pela hora de Lisboa (a mudança da hora não mexe). */
function momentos(agora) {
	const hoje = hojeEmLisboa(agora);
	const hora = Number(horaEmLisboa(agora).slice(0, 2));
	return {
		hoje,
		resumoDia: hora === 8,
		resumoSemana: hora === 21 && diaDaSemana(hoje) === 7
	};
}
/** "A", "A e B", "A, B e C", "A, B, C e mais 2" */
function listaCurta(titulos, max = 3) {
	if (titulos.length <= max) {
		if (titulos.length <= 1) return titulos.join("");
		return `${titulos.slice(0, -1).join(", ")} e ${titulos.at(-1)}`;
	}
	return `${titulos.slice(0, max).join(", ")} e mais ${titulos.length - max}`;
}
var hora = (h) => {
	const [hh, mm] = h.split(":");
	return mm === "00" ? `${Number(hh)}h` : `${Number(hh)}h${mm}`;
};
var daPessoa = (i, chave) => !i.arquivado && visivelPara(i, chave);
/** Para hoje (atrasadas e de hoje) dessa pessoa + de qualquer um, como na página Hoje. */
function paraHojeDe(itens, pausas, hoje, chave) {
	return itens.filter((i) => daPessoa(i, chave) && i.tipo !== "agendamento" && i.aparece_hoje).map((i) => ({
		i,
		e: estado(i, hoje, pausas)
	})).filter(({ e }) => e.estado === "hoje" || e.estado === "atrasada").sort((a, b) => ("data" in a.e && "data" in b.e ? a.e.data.localeCompare(b.e.data) : 0) || a.i.titulo.localeCompare(b.i.titulo, "pt")).map(({ i }) => i);
}
var agendamentosDe = (itens, chave, de, ate) => itens.filter((i) => daPessoa(i, chave) && i.tipo === "agendamento" && i.proxima_data !== null && i.proxima_data >= de && i.proxima_data <= ate).sort((a, b) => `${a.proxima_data}${a.hora ?? ""}`.localeCompare(`${b.proxima_data}${b.hora ?? ""}`));
/** Garantias que chegam hoje aos 30 dias do fim (avisa uma vez). */
function garantiasAAcabar(garantias, hoje) {
	return garantias.filter((g) => diasEntre(hoje, dataLocal(g.fim_garantia)) === 30);
}
/** Resumo do dia às 8h. null se não houver nada a dizer. */
function resumoDia(itens, pausas, hoje, chave, nomes, garantias = []) {
	const tarefas = paraHojeDe(itens, pausas, hoje, chave).map((i) => i.titulo);
	const agenda = agendamentosDe(itens, chave, hoje, hoje).map((i) => i.hora ? `${i.titulo} às ${hora(i.hora)}` : i.titulo);
	const avisos = garantiasAAcabar(garantias, hoje).map((g) => `A garantia de ${g.titulo} acaba a ${diaMes(dataLocal(g.fim_garantia))}.`);
	if (!tarefas.length && !agenda.length && !avisos.length) return null;
	const linhas = [
		tarefas.length ? `Para hoje: ${listaCurta(tarefas)}.` : "Nada para hoje.",
		...agenda.length ? [`Agendado: ${listaCurta(agenda)}.`] : [],
		...avisos
	];
	return {
		titulo: `Bom dia, ${nomes[chave]}`,
		corpo: linhas.join("\n"),
		url: "/",
		etiqueta: `resumo-dia-${hoje}`
	};
}
/** Contas no dia em que vencem (as de débito direto já foram tratadas às 6h). */
function contasNoDia(itens, pausas, hoje, chave) {
	const contas = itens.filter((i) => daPessoa(i, chave) && i.tipo === "conta").filter((i) => {
		return estado(i, hoje, pausas).estado === "hoje";
	}).map((i) => i.titulo);
	if (!contas.length) return null;
	return {
		titulo: contas.length === 1 ? "Conta para hoje" : "Contas para hoje",
		corpo: `${listaCurta(contas)}.`,
		url: "/tarefas?tipo=contas",
		etiqueta: `contas-${hoje}`
	};
}
var DIAS_CURTOS = [
	"seg",
	"ter",
	"qua",
	"qui",
	"sex",
	"sáb",
	"dom"
];
/** Resumo da semana, domingo às 21h: o que vem de segunda a domingo. */
function resumoSemana(itens, pausas, domingo, chave) {
	const segunda = somarDias(domingo, 1);
	const fim = somarDias(domingo, 7);
	const dia = (d) => DIAS_CURTOS[diaDaSemana(d) - 1];
	const agenda = agendamentosDe(itens, chave, segunda, fim).map((i) => `${i.titulo} (${dia(dataLocal(i.proxima_data))}${i.hora ? ` ${hora(i.hora)}` : ""})`);
	const tarefas = itens.filter((i) => daPessoa(i, chave) && i.tipo !== "agendamento" && i.aparece_hoje).map((i) => ({
		i,
		e: estado(i, segunda, pausas)
	})).filter(({ e }) => "data" in e && e.estado !== "em_pausa" && e.data >= segunda && e.data <= fim).sort((a, b) => ("data" in a.e && "data" in b.e ? a.e.data.localeCompare(b.e.data) : 0) || a.i.titulo.localeCompare(b.i.titulo, "pt")).map(({ i, e }) => `${i.titulo} (${dia(e.data)})`);
	if (!agenda.length && !tarefas.length) return null;
	return {
		titulo: "A semana que vem",
		corpo: [...agenda.length ? [`Agendado: ${listaCurta(agenda, 4)}.`] : [], ...tarefas.length ? [`Tarefas e contas: ${listaCurta(tarefas, 4)}.`] : []].join("\n"),
		url: "/agenda",
		etiqueta: `semana-${segunda}`
	};
}
/**
* "Quando o outro trata de algo que era meu": a quem avisar (ou null).
* Era meu = quem trata sou eu, ou alterna e era a minha vez.
*/
function destinatarioOutroTratou(item, conclusao) {
	if (!conclusao.feita_por) return null;
	const dono = item.quem === "nuno" || item.quem === "rita" ? item.quem : item.quem === "alternar" ? conclusao.anterior_proximo_quem : null;
	return dono && dono !== conclusao.feita_por ? dono : null;
}
function mensagemOutroTratou(item, quemTratou, feitaEm, nomes) {
	const pelo = quemTratou === "rita" ? "pela" : "pelo";
	return {
		titulo: item.titulo,
		corpo: `Tratado ${pelo} ${nomes[quemTratou]} às ${hora(horaEmLisboa(feitaEm))}.`,
		url: "/tarefas",
		etiqueta: `tratado-${item.id}`
	};
}
// src/core/nfc/nfc.ts
/** Uma segunda leitura do mesmo autocolante pela mesma pessoa, dentro deste tempo, é ignorada. */
var JANELA_NFC_MIN = 10;
/** Prefixo dos tokens (ajuda a reconhecê-los num atalho). */
var PREFIXO = "cpc_";
/** Token pessoal novo: 32 bytes aleatórios em hexadecimal. Mostra-se uma vez; guarda-se o hash. */
function novoToken() {
	const b = crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(32));
	return PREFIXO + Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
}
/** SHA-256 do token em hexadecimal (o que fica em nfc_token.hash). */
async function hashToken(token) {
	const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token.trim()));
	return Array.from(new Uint8Array(h), (x) => x.toString(16).padStart(2, "0")).join("");
}
/** "Filtro do exaustor" → "filtro-do-exaustor" (o slug aceite pela base de dados). */
function slugDe(texto) {
	return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/g, "");
}
var slugValido = (s) => /^[a-z0-9-]{1,40}$/.test(s);
/** A última leitura foi há menos de 10 minutos? */
function leituraRepetida(ultima, agora) {
	if (!ultima) return false;
	const idade = agora.getTime() - Date.parse(ultima);
	return idade >= 0 && idade < 6e5;
}
/** Resposta do endpoint (aparece na notificação do atalho). */
var respostaNfc = {
	tratado: (titulo) => ({
		ok: true,
		mensagem: `${titulo}: tratado`
	}),
	repetida: (titulo) => ({
		ok: true,
		mensagem: `${titulo}: já estava tratado há instantes`
	}),
	semTag: () => ({
		ok: false,
		mensagem: "Este autocolante não está associado"
	}),
	semToken: () => ({
		ok: false,
		mensagem: "Token inválido ou revogado"
	}),
	alterado: (titulo) => ({
		ok: false,
		mensagem: `${titulo}: mudou entretanto, tenta outra vez`
	})
};
/** URL do autocolante (forma B): /t/:slug */
var urlAutocolante = (origem, slug) => `${origem.replace(/\/$/, "")}/t/${slug}`;
// src/core/guardados/preview.ts
var ENTIDADES = {
	amp: "&",
	lt: "<",
	gt: ">",
	quot: "\"",
	apos: "'",
	nbsp: " "
};
function descodificar(s) {
	return s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&([a-z]+);/gi, (m, n) => ENTIDADES[n.toLowerCase()] ?? m);
}
var limpar = (s, max) => {
	const t = s ? descodificar(s).replace(/\s+/g, " ").trim() : "";
	return t ? t.slice(0, max) : null;
};
/** Atributos de uma tag (<meta property="og:title" content="…">). */
function atributos(tag) {
	const out = {};
	for (const m of tag.matchAll(/([a-zA-Z:_-]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/g)) out[m[1].toLowerCase()] = m[3] ?? m[4] ?? m[5] ?? "";
	return out;
}
/** Só endereços http(s) públicos: nada de localhost nem redes privadas (a função corre no servidor). */
function urlPublico(texto) {
	let u;
	try {
		u = new URL(texto.trim());
	} catch {
		return null;
	}
	if (u.protocol !== "https:" && u.protocol !== "http:") return null;
	if (u.username || u.password) return null;
	const h = u.hostname.toLowerCase().replace(/^\[|\]$/g, "");
	if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") || h.endsWith(".internal")) return null;
	if (!h.includes(".") && !h.includes(":")) return null;
	const ip4 = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(h);
	if (ip4) {
		const [a, b] = [Number(ip4[1]), Number(ip4[2])];
		if (a === 0 || a === 10 || a === 127 || a === 169 && b === 254 || a === 172 && b >= 16 && b <= 31 || a === 192 && b === 168 || a === 100 && b >= 64 && b <= 127 || a >= 224) return null;
	}
	if (h.includes(":")) return null;
	return u;
}
function lerPreview(html, base) {
	const cabeca = html.slice(0, 3e5);
	const meta = {};
	for (const m of cabeca.matchAll(/<meta\b[^>]*>/gi)) {
		const a = atributos(m[0]);
		const nome = (a.property ?? a.name ?? "").toLowerCase();
		if (nome && a.content !== void 0 && !(nome in meta)) meta[nome] = a.content;
	}
	const titulo = meta["og:title"] ?? meta["twitter:title"] ?? /<title[^>]*>([^<]*)<\/title>/i.exec(cabeca)?.[1];
	let imagem = meta["og:image:secure_url"] ?? meta["og:image"] ?? meta["twitter:image"] ?? null;
	if (imagem) try {
		const u = new URL(descodificar(imagem), base);
		imagem = u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
	} catch {
		imagem = null;
	}
	let site = meta["og:site_name"] ?? null;
	if (!site) try {
		site = new URL(base).hostname.replace(/^www\./, "");
	} catch {
		site = null;
	}
	return {
		titulo: limpar(titulo, 200),
		imagem,
		descricao: limpar(meta["og:description"] ?? meta.description ?? meta["twitter:description"], 300),
		site: limpar(site, 80)
	};
}
/** Partilha do telemóvel (Web Share Target): o link pode vir em url, em text ou nos dois. */
function lerPartilha(p) {
	const texto = [
		p.url,
		p.text,
		p.title
	].filter(Boolean).join(" ");
	const link = /https?:\/\/[^\s<>"]+/i.exec(texto)?.[0]?.replace(/[).,;!?]+$/, "") ?? null;
	const semLink = (s) => s ? s.replace(/https?:\/\/[^\s<>"]+/gi, "").replace(/\s+/g, " ").trim() : "";
	const titulo = semLink(p.title) || semLink(p.text) || null;
	return {
		link,
		titulo: titulo ? titulo.slice(0, 200) : null
	};
}
export { DIAS_AVISO_GARANTIA, FUSO, HORA_DEBITO_DIRETO, HORA_RESUMO_DIA, HORA_RESUMO_SEMANA, JANELA_NFC_MIN, NOTIFICACOES_POR_DEFEITO, REGRA_POR_DEFEITO, adiar, avancarPeriodo, comparar, construirRegra, contasNoDia, dataEfetiva, dataLocal, deParts, debitoDiretoPendente, descodificar, desfazer, destinatarioOutroTratou, diaDaSemana, diaMes, diaNoMes, diasEntre, estado, garantiasAAcabar, hashToken, hojeEmLisboa, horaCurta, horaEmLisboa, inicioDaSemana, instanteEmLisboa, janelaPorDefeito, leituraRepetida, lerPartilha, lerPreview, lerRegra, listaCurta, maxData, mensagemOutroTratou, momentos, novoToken, ocorrenciaDesde, outraPessoa, paraHojeDe, partes, pausaEmCurso, proximaData, proximaOcorrencia, respostaNfc, resumoDia, resumoSemana, slugDe, slugValido, somarDias, somarMeses, textoEmPausa, textoPeriodicidade, textoQuando, textoQuem, textoTratado, textoUltimaVez, tratadoRecente, tratar, ultimaVez, ultimoDiaDoMes, urlAutocolante, urlPublico, visivelPara };
