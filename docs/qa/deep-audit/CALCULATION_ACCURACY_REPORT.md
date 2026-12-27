# Calculation accuracy

The calendar tests verify January 31 rollover, leap years, daylight-saving transitions, invalid dates and as-of dates before birth. The chosen behavior clamps monthly anniversaries to the last day of a shorter month and recognizes February 29 birthdays on March 1 during non-leap years. The tests ran in America/New_York.

Reference checks include zero-rate loan payoff and rent-versus-buy schedules, page ordering and size for images-to-PDF, EMI reference values, and forward/reverse SI data unit conversions. [Priority assertions](evidence/priority.log) · [Calendar and converter checks](evidence/unit-checks.log) · [NIST unit reference](https://pml.nist.gov/cuu/Units/binary.html)

The broad validators exercise default and edge inputs for 3,014 Global3000 implementations, 1,011 Global1000 implementations, 500 Global500 implementations and 679 calculator definitions in the legacy verification script. These cohorts can overlap and the breadth counts measure execution. Independent numerical coverage remains limited to the identified fixtures. Tax and other regulatory tools still require jurisdiction- and year-specific sign-off. [Global3000](evidence/global3000.json) · [Global1000](evidence/global1000.json) · [Global500](evidence/global500.json) · [Legacy](evidence/legacy-calcs.json)
